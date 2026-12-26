import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ChatWsService } from './chat-ws.service.js';
import { ChatService } from './chat.service.js';
import type {
  ConversationDto,
  MarkReadResultDto,
  MessageDto,
  MessagesPageDto,
} from './chat.types.js';
import { CreateConversationDto } from './dto/create-conversation.dto.js';
import { GetMessagesQueryDto } from './dto/get-messages-query.dto.js';
import { SendMessageDto } from './dto/send-message.dto.js';

@Controller('api/chat/conversations')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatWsService: ChatWsService,
  ) {}

  @Get()
  listConversations(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ConversationDto[]> {
    return this.chatService.listConversations(user.id);
  }

  @Post()
  async createConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateConversationDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ConversationDto> {
    const { conversation, created } =
      await this.chatService.getOrCreateConversation(
        user.id,
        dto.participantId,
      );

    response.status(created ? HttpStatus.CREATED : HttpStatus.OK);
    return conversation;
  }

  @Get(':id')
  getConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ): Promise<ConversationDto> {
    return this.chatService.getConversationById(user.id, conversationId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteConversation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ): Promise<void> {
    const participantIds = await this.chatService.deleteConversation(
      user.id,
      conversationId,
    );
    this.chatWsService.broadcastConversationDeleted(
      participantIds,
      conversationId,
    );
  }

  @Get(':id/messages')
  getMessages(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Query() query: GetMessagesQueryDto,
  ): Promise<MessagesPageDto> {
    return this.chatService.getMessages(
      user.id,
      conversationId,
      query.limit,
      query.cursor,
    );
  }

  @Post(':id/messages')
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Body() dto: SendMessageDto,
  ): Promise<MessageDto> {
    const { message, participantIds } = await this.chatService.sendMessage(
      user.id,
      conversationId,
      dto.content,
    );
    this.chatWsService.broadcastNewMessage(participantIds, message);
    return message;
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) conversationId: string,
  ): Promise<MarkReadResultDto> {
    const { result, participantIds } =
      await this.chatService.markConversationAsRead(user.id, conversationId);
    this.chatWsService.broadcastConversationRead(
      participantIds,
      conversationId,
      user.id,
      result.readAt,
    );
    return result;
  }
}

@Controller('api/chat/presence')
@UseGuards(JwtAuthGuard)
export class ChatPresenceController {
  constructor(private readonly chatWsService: ChatWsService) {}

  @Get()
  getPresence(
    @Query('userIds') rawUserIds?: string | string[],
  ): { onlineUserIds: string[] } {
    const requestedIds = Array.isArray(rawUserIds)
      ? rawUserIds
      : (rawUserIds ?? '').split(',');

    const normalized = Array.from(
      new Set(
        requestedIds
          .map((id) => id.trim().toLowerCase())
          .filter((id) => id.length > 0),
      ),
    );

    // Replace `getOnlineUserIds(normalized)` with the exact method name
    // you expose on ChatWsService (or PresenceService).
    const onlineUserIds = this.chatWsService.getOnlineUserIds(normalized);
    return { onlineUserIds };
  }
}