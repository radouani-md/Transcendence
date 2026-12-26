var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, Query, Res, UseGuards, } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ChatWsService } from './chat-ws.service.js';
import { ChatService } from './chat.service.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { GetMessagesQueryDto } from './dto/get-messages-query.dto.js';
import { SendMessageDto } from './dto/send-message.dto.js';
let ChatController = class ChatController {
    chatService;
    chatWsService;
    constructor(chatService, chatWsService) {
        this.chatService = chatService;
        this.chatWsService = chatWsService;
    }
    listConversations(user) {
        return this.chatService.listConversations(user.id);
    }
    async createConversation(user, dto, response) {
        const { conversation, created } = await this.chatService.getOrCreateConversation(user.id, dto.participantId);
        response.status(created ? HttpStatus.CREATED : HttpStatus.OK);
        return conversation;
    }
    getConversation(user, conversationId) {
        return this.chatService.getConversationById(user.id, conversationId);
    }
    async deleteConversation(user, conversationId) {
        const participantIds = await this.chatService.deleteConversation(user.id, conversationId);
        this.chatWsService.broadcastConversationDeleted(participantIds, conversationId);
    }
    getMessages(user, conversationId, query) {
        return this.chatService.getMessages(user.id, conversationId, query.limit, query.cursor);
    }
    async sendMessage(user, conversationId, dto) {
        const { message, participantIds } = await this.chatService.sendMessage(user.id, conversationId, dto.content);
        this.chatWsService.broadcastNewMessage(participantIds, message);
        return message;
    }
    async markAsRead(user, conversationId) {
        const { result, participantIds } = await this.chatService.markConversationAsRead(user.id, conversationId);
        this.chatWsService.broadcastConversationRead(participantIds, conversationId, user.id, result.readAt);
        return result;
    }
};
__decorate([
    Get(),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "listConversations", null);
__decorate([
    Post(),
    __param(0, CurrentUser()),
    __param(1, Body()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, CreateConversationDto, Object]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "createConversation", null);
__decorate([
    Get(':id'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getConversation", null);
__decorate([
    Delete(':id'),
    HttpCode(HttpStatus.NO_CONTENT),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "deleteConversation", null);
__decorate([
    Get(':id/messages'),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, GetMessagesQueryDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "getMessages", null);
__decorate([
    Post(':id/messages'),
    HttpCode(HttpStatus.CREATED),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseUUIDPipe)),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, SendMessageDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "sendMessage", null);
__decorate([
    Post(':id/read'),
    HttpCode(HttpStatus.OK),
    __param(0, CurrentUser()),
    __param(1, Param('id', ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "markAsRead", null);
ChatController = __decorate([
    Controller('api/chat/conversations'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [ChatService,
        ChatWsService])
], ChatController);
export { ChatController };
let ChatPresenceController = class ChatPresenceController {
    chatWsService;
    constructor(chatWsService) {
        this.chatWsService = chatWsService;
    }
    getPresence(rawUserIds) {
        const requestedIds = Array.isArray(rawUserIds)
            ? rawUserIds
            : (rawUserIds ?? '').split(',');
        const normalized = Array.from(new Set(requestedIds
            .map((id) => id.trim().toLowerCase())
            .filter((id) => id.length > 0)));
        const onlineUserIds = this.chatWsService.getOnlineUserIds(normalized);
        return { onlineUserIds };
    }
};
__decorate([
    Get(),
    __param(0, Query('userIds')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Object)
], ChatPresenceController.prototype, "getPresence", null);
ChatPresenceController = __decorate([
    Controller('api/chat/presence'),
    UseGuards(JwtAuthGuard),
    __metadata("design:paramtypes", [ChatWsService])
], ChatPresenceController);
export { ChatPresenceController };
//# sourceMappingURL=chat.controller.js.map