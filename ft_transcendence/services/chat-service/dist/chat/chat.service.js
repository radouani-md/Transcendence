var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DEFAULT_MESSAGES_LIMIT, MAX_MESSAGES_LIMIT, MAX_MESSAGE_LENGTH, } from './chat.types.js';
let ChatService = class ChatService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    canonicalPair(userId, participantId) {
        const first = userId.toLowerCase();
        const second = participantId.toLowerCase();
        if (first === second) {
            throw new BadRequestException('Cannot create a conversation with yourself');
        }
        return first < second ? [first, second] : [second, first];
    }
    toMessageDto(message) {
        return {
            id: message.id,
            conversationId: message.conversationId,
            senderId: message.senderId,
            content: message.content,
            createdAt: message.createdAt.toISOString(),
            readAt: message.readAt ? message.readAt.toISOString() : null,
        };
    }
    toConversationDto(conversation, currentUserId, lastMessage, unreadCount) {
        const normalizedUserId = currentUserId.toLowerCase();
        const participantId = conversation.userAId.toLowerCase() === normalizedUserId
            ? conversation.userBId
            : conversation.userAId;
        return {
            id: conversation.id,
            userAId: conversation.userAId,
            userBId: conversation.userBId,
            participantId,
            lastMessage: lastMessage ? this.toMessageDto(lastMessage) : null,
            unreadCount,
            createdAt: conversation.createdAt.toISOString(),
            updatedAt: conversation.updatedAt.toISOString(),
        };
    }
    isParticipant(conversation, userId) {
        const normalizedUserId = userId.toLowerCase();
        return (conversation.userAId.toLowerCase() === normalizedUserId ||
            conversation.userBId.toLowerCase() === normalizedUserId);
    }
    async assertParticipant(userId, conversationId) {
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
        });
        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }
        if (!this.isParticipant(conversation, userId)) {
            throw new ForbiddenException('You are not a participant in this conversation');
        }
        return conversation;
    }
    async listConversations(userId) {
        const normalizedUserId = userId.toLowerCase();
        const conversations = await this.prisma.conversation.findMany({
            where: {
                OR: [{ userAId: normalizedUserId }, { userBId: normalizedUserId }],
            },
            orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
            include: {
                messages: {
                    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                    take: 1,
                },
            },
        });
        if (conversations.length === 0) {
            return [];
        }
        const unreadGroups = await this.prisma.message.groupBy({
            by: ['conversationId'],
            where: {
                conversationId: { in: conversations.map((c) => c.id) },
                senderId: { not: normalizedUserId },
                readAt: null,
            },
            _count: { _all: true },
        });
        const unreadByConversation = new Map();
        for (const group of unreadGroups) {
            unreadByConversation.set(group.conversationId, group._count._all);
        }
        return conversations.map((conversation) => this.toConversationDto(conversation, normalizedUserId, conversation.messages[0] ?? null, unreadByConversation.get(conversation.id) ?? 0));
    }
    async getOrCreateConversation(userId, participantId) {
        const [userAId, userBId] = this.canonicalPair(userId, participantId);
        const existing = await this.prisma.conversation.findUnique({
            where: {
                userAId_userBId: { userAId, userBId },
            },
            include: {
                messages: {
                    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                    take: 1,
                },
            },
        });
        if (existing) {
            const unreadCount = await this.prisma.message.count({
                where: {
                    conversationId: existing.id,
                    senderId: { not: userId.toLowerCase() },
                    readAt: null,
                },
            });
            return {
                conversation: this.toConversationDto(existing, userId, existing.messages[0] ?? null, unreadCount),
                created: false,
            };
        }
        try {
            const createdConversation = await this.prisma.conversation.create({
                data: { userAId, userBId },
            });
            return {
                conversation: this.toConversationDto(createdConversation, userId, null, 0),
                created: true,
            };
        }
        catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                const raced = await this.prisma.conversation.findUnique({
                    where: {
                        userAId_userBId: { userAId, userBId },
                    },
                    include: {
                        messages: {
                            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                            take: 1,
                        },
                    },
                });
                if (raced) {
                    const unreadCount = await this.prisma.message.count({
                        where: {
                            conversationId: raced.id,
                            senderId: { not: userId.toLowerCase() },
                            readAt: null,
                        },
                    });
                    return {
                        conversation: this.toConversationDto(raced, userId, raced.messages[0] ?? null, unreadCount),
                        created: false,
                    };
                }
            }
            throw error;
        }
    }
    async getConversationById(userId, conversationId) {
        const conversation = await this.assertParticipant(userId, conversationId);
        const [lastMessage, unreadCount] = await Promise.all([
            this.prisma.message.findFirst({
                where: { conversationId: conversation.id },
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            }),
            this.prisma.message.count({
                where: {
                    conversationId: conversation.id,
                    senderId: { not: userId.toLowerCase() },
                    readAt: null,
                },
            }),
        ]);
        return this.toConversationDto(conversation, userId, lastMessage, unreadCount);
    }
    async deleteConversation(userId, conversationId) {
        const conversation = await this.assertParticipant(userId, conversationId);
        await this.prisma.conversation.delete({
            where: { id: conversation.id },
        });
        return [conversation.userAId, conversation.userBId];
    }
    async getMessages(userId, conversationId, limit, cursor) {
        await this.assertParticipant(userId, conversationId);
        const effectiveLimit = Math.min(Math.max(limit ?? DEFAULT_MESSAGES_LIMIT, 1), MAX_MESSAGES_LIMIT);
        const where = { conversationId };
        if (cursor) {
            const cursorMessage = await this.prisma.message.findFirst({
                where: { id: cursor, conversationId },
                select: { id: true, createdAt: true },
            });
            if (!cursorMessage) {
                throw new BadRequestException('Invalid pagination cursor');
            }
            where.OR = [
                { createdAt: { lt: cursorMessage.createdAt } },
                {
                    createdAt: cursorMessage.createdAt,
                    id: { lt: cursorMessage.id },
                },
            ];
        }
        const rows = await this.prisma.message.findMany({
            where,
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: effectiveLimit + 1,
        });
        const hasMore = rows.length > effectiveLimit;
        const pageRows = hasMore ? rows.slice(0, effectiveLimit) : rows;
        pageRows.reverse();
        return {
            messages: pageRows.map((message) => this.toMessageDto(message)),
            nextCursor: hasMore && pageRows.length > 0 ? pageRows[0].id : null,
            hasMore,
        };
    }
    async sendMessage(userId, conversationId, rawContent) {
        const content = rawContent.trim();
        if (content.length === 0) {
            throw new BadRequestException('Message content cannot be empty');
        }
        if (content.length > MAX_MESSAGE_LENGTH) {
            throw new BadRequestException(`Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
        }
        const conversation = await this.assertParticipant(userId, conversationId);
        const senderId = userId.toLowerCase();
        const savedMessage = await this.prisma.$transaction(async (tx) => {
            const message = await tx.message.create({
                data: {
                    conversationId: conversation.id,
                    senderId,
                    content,
                },
            });
            await tx.conversation.update({
                where: { id: conversation.id },
                data: { updatedAt: message.createdAt },
            });
            return message;
        });
        return {
            message: this.toMessageDto(savedMessage),
            participantIds: [conversation.userAId, conversation.userBId],
        };
    }
    async markConversationAsRead(userId, conversationId) {
        const conversation = await this.assertParticipant(userId, conversationId);
        const normalizedUserId = userId.toLowerCase();
        const readAt = new Date();
        const updateResult = await this.prisma.message.updateMany({
            where: {
                conversationId: conversation.id,
                senderId: { not: normalizedUserId },
                readAt: null,
            },
            data: { readAt },
        });
        return {
            result: {
                conversationId: conversation.id,
                readAt: readAt.toISOString(),
                updatedCount: updateResult.count,
            },
            participantIds: [conversation.userAId, conversation.userBId],
        };
    }
};
ChatService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService])
], ChatService);
export { ChatService };
//# sourceMappingURL=chat.service.js.map