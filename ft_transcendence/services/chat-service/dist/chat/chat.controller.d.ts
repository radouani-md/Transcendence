import type { Response } from 'express';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { ChatWsService } from './chat-ws.service.js';
import { ChatService } from './chat.service.js';
import type { ConversationDto, MarkReadResultDto, MessageDto, MessagesPageDto } from './chat.types.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { GetMessagesQueryDto } from './dto/get-messages-query.dto.js';
import { SendMessageDto } from './dto/send-message.dto.js';
export declare class ChatController {
    private readonly chatService;
    private readonly chatWsService;
    constructor(chatService: ChatService, chatWsService: ChatWsService);
    listConversations(user: AuthenticatedUser): Promise<ConversationDto[]>;
    createConversation(user: AuthenticatedUser, dto: CreateConversationDto, response: Response): Promise<ConversationDto>;
    getConversation(user: AuthenticatedUser, conversationId: string): Promise<ConversationDto>;
    deleteConversation(user: AuthenticatedUser, conversationId: string): Promise<void>;
    getMessages(user: AuthenticatedUser, conversationId: string, query: GetMessagesQueryDto): Promise<MessagesPageDto>;
    sendMessage(user: AuthenticatedUser, conversationId: string, dto: SendMessageDto): Promise<MessageDto>;
    markAsRead(user: AuthenticatedUser, conversationId: string): Promise<MarkReadResultDto>;
}
export declare class ChatPresenceController {
    private readonly chatWsService;
    constructor(chatWsService: ChatWsService);
    getPresence(rawUserIds?: string | string[]): {
        onlineUserIds: string[];
    };
}
