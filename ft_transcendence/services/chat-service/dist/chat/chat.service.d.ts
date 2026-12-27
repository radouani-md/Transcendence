import type { Conversation } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { type ConversationDto, type MarkReadResultDto, type MessageDto, type MessagesPageDto } from './chat.types.js';
export declare class ChatService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    canonicalPair(userId: string, participantId: string): [string, string];
    private toMessageDto;
    private toConversationDto;
    private isParticipant;
    assertParticipant(userId: string, conversationId: string): Promise<Conversation>;
    listConversations(userId: string): Promise<ConversationDto[]>;
    getOrCreateConversation(userId: string, participantId: string): Promise<{
        conversation: ConversationDto;
        created: boolean;
    }>;
    getConversationById(userId: string, conversationId: string): Promise<ConversationDto>;
    deleteConversation(userId: string, conversationId: string): Promise<[string, string]>;
    getMessages(userId: string, conversationId: string, limit?: number, cursor?: string): Promise<MessagesPageDto>;
    sendMessage(userId: string, conversationId: string, rawContent: string): Promise<{
        message: MessageDto;
        participantIds: [string, string];
    }>;
    markConversationAsRead(userId: string, conversationId: string): Promise<{
        result: MarkReadResultDto;
        participantIds: [string, string];
    }>;
}
