import {
  HttpException,
  // Error thrown when the session is over.
  UnauthorizedException,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocket, WebSocketServer, type RawData } from 'ws';
import { isValidUuid } from '../auth/auth.types.js';
import { JwtTokenService } from '../auth/jwt-token.service.js';
import { ChatService } from './chat.service.js';
import {
  MAX_MESSAGE_LENGTH,
  type ClientWsEvent,
  type MessageDto,
  type ServerWsEvent,
} from './chat.types.js';

const WS_CHAT_PATH = '/ws/chat';
const WS_MAX_PAYLOAD_BYTES = 16 * 1024;
const WS_HEARTBEAT_INTERVAL_MS = 30_000;

interface AuthenticatedSocket extends WebSocket {
  userId: string;
  isAlive: boolean;
  // Token of this connection, kept to check it again later.
  accessToken: string;
}

@Injectable()
export class ChatWsService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(ChatWsService.name);
  private readonly connections = new Map<string, Set<AuthenticatedSocket>>();
  private wss: WebSocketServer | null = null;
  private httpServer: Server | null = null;
  private upgradeHandler:
    | ((req: IncomingMessage, socket: Duplex, head: Buffer) => void)
    | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly jwtTokenService: JwtTokenService,
    private readonly chatService: ChatService,
  ) {}

  onApplicationBootstrap(): void {
    const adapter = this.httpAdapterHost.httpAdapter;
    if (!adapter) {
      return;
    }

    const server = adapter.getHttpServer() as Server | undefined;
    if (!server || typeof server.on !== 'function') {
      return;
    }

    this.attach(server);
  }

  attach(server: Server): void {
    if (this.wss) {
      return;
    }

    this.httpServer = server;
    this.wss = new WebSocketServer({
      noServer: true,
      maxPayload: WS_MAX_PAYLOAD_BYTES,
    });

    this.upgradeHandler = (req, socket, head) => {
      void this.handleUpgrade(req, socket, head);
    };

    server.on('upgrade', this.upgradeHandler);

    this.heartbeatTimer = setInterval(() => {
      for (const sockets of this.connections.values()) {
        for (const client of sockets) {
          if (!client.isAlive) {
            client.terminate();
            continue;
          }
          client.isAlive = false;
          client.ping();
          // SEC-08: every 30 seconds, check that the user is still allowed.
          void this.closeIfSessionEnded(client);
        }
      }
    }, WS_HEARTBEAT_INTERVAL_MS);
    this.heartbeatTimer.unref();
  }

  onModuleDestroy(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    if (this.httpServer && this.upgradeHandler) {
      this.httpServer.off('upgrade', this.upgradeHandler);
      this.upgradeHandler = null;
    }

    for (const sockets of this.connections.values()) {
      for (const client of sockets) {
        client.close(1001, 'Server shutting down');
      }
    }
    this.connections.clear();

    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
  }

  broadcastNewMessage(
    participantIds: readonly [string, string],
    message: MessageDto,
  ): void {
    this.sendToUsers(participantIds, {
      type: 'message:new',
      message,
    });
  }

  broadcastConversationRead(
    participantIds: readonly [string, string],
    conversationId: string,
    readerUserId: string,
    readAt: string,
  ): void {
    const normalizedReader = readerUserId.toLowerCase();
    const otherParticipants = participantIds.filter(
      (id) => id.toLowerCase() !== normalizedReader,
    );

    this.sendToUsers(otherParticipants, {
      type: 'conversation:read',
      conversationId,
      userId: normalizedReader,
      readAt,
    });
  }

  broadcastConversationDeleted(
    participantIds: readonly [string, string],
    conversationId: string,
  ): void {
    this.sendToUsers(participantIds, {
      type: 'conversation:deleted',
      conversationId,
    });
  }

  private async handleUpgrade(
    request: IncomingMessage,
    socket: Duplex,
    head: Buffer,
  ): Promise<void> {
    let url: URL;
    try {
      url = new URL(request.url ?? '', 'http://localhost');
    } catch {
      this.rejectUpgrade(socket, 400, 'Bad Request');
      return;
    }

    if (url.pathname !== WS_CHAT_PATH) {
      return;
    }

    const token =
      this.jwtTokenService.extractBearerToken(request.headers.authorization) ??
      url.searchParams.get('token');

    if (!token) {
      this.rejectUpgrade(socket, 401, 'Unauthorized');
      return;
    }

    let userId: string;
    try {
      const user = await this.jwtTokenService.verifyAccessToken(token);
      userId = user.id;
    } catch {
      this.rejectUpgrade(socket, 401, 'Unauthorized');
      return;
    }

    if (socket.destroyed || !this.wss) {
      return;
    }

    this.wss.handleUpgrade(request, socket, head, (ws) => {
      const client = ws as AuthenticatedSocket;
      client.userId = userId;
      client.isAlive = true;
      // Remember the token.
      client.accessToken = token;
      this.registerConnection(client);
    });
  }

  // Close the socket when the session is over.
  private async closeIfSessionEnded(
    // Connection to check.
    client: AuthenticatedSocket,
  // Nothing to return.
  ): Promise<void> {
    try {
      // SEC-08: check the session again. If auth is down, the socket stays open.
      await this.jwtTokenService.verifyAccessToken(client.accessToken);
    } catch (error) {
      // The session is over.
      if (error instanceof UnauthorizedException) {
        // 1008 means refused by the rules: close the chat.
        client.close(1008, 'Session ended');
      }
    }
  }

  private rejectUpgrade(socket: Duplex, status: number, text: string): void {
    if (!socket.destroyed) {
      socket.write(
        `HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${text}`,
      );
      socket.destroy();
    }
  }

  private registerConnection(client: AuthenticatedSocket): void {
    let userSockets = this.connections.get(client.userId);
    if (!userSockets) {
      userSockets = new Set<AuthenticatedSocket>();
      this.connections.set(client.userId, userSockets);
    }
    userSockets.add(client);

    client.on('pong', () => {
      client.isAlive = true;
    });

    client.on('message', (rawData) => {
      void this.handleClientMessage(client, rawData);
    });

    client.on('close', () => {
      this.removeConnection(client);
    });

    client.on('error', () => {
      this.removeConnection(client);
    });

    this.sendEvent(client, {
      type: 'connected',
      userId: client.userId,
    });
  }

  private removeConnection(client: AuthenticatedSocket): void {
    const userSockets = this.connections.get(client.userId);
    if (!userSockets) {
      return;
    }

    userSockets.delete(client);
    if (userSockets.size === 0) {
      this.connections.delete(client.userId);
    }
  }

  private decodeRawData(rawData: RawData): string {
    if (typeof rawData === 'string') {
      return rawData;
    }
    if (Buffer.isBuffer(rawData)) {
      return rawData.toString('utf8');
    }
    if (Array.isArray(rawData)) {
      return Buffer.concat(rawData).toString('utf8');
    }
    return Buffer.from(rawData).toString('utf8');
  }

  private parseClientEvent(
    rawData: RawData,
  ):
    | { ok: true; event: ClientWsEvent }
    | { ok: false; code: string; message: string } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(this.decodeRawData(rawData));
    } catch {
      return {
        ok: false,
        code: 'INVALID_JSON',
        message: 'Invalid JSON payload',
      };
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {
        ok: false,
        code: 'INVALID_PAYLOAD',
        message: 'WebSocket payload must be a JSON object',
      };
    }

    const record = parsed as Record<string, unknown>;
    const keys = Object.keys(record);

    if (record.type === 'message:send') {
      const allowedKeys = new Set(['type', 'conversationId', 'content']);
      if (keys.some((key) => !allowedKeys.has(key))) {
        return {
          ok: false,
          code: 'INVALID_PAYLOAD',
          message: 'Unexpected fields in message:send payload',
        };
      }

      if (!isValidUuid(record.conversationId)) {
        return {
          ok: false,
          code: 'INVALID_UUID',
          message: 'conversationId must be a valid UUID',
        };
      }

      if (typeof record.content !== 'string') {
        return {
          ok: false,
          code: 'INVALID_CONTENT',
          message: 'Message content must be a string',
        };
      }

      const trimmed = record.content.trim();
      if (trimmed.length === 0) {
        return {
          ok: false,
          code: 'EMPTY_MESSAGE',
          message: 'Message content cannot be empty',
        };
      }

      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        return {
          ok: false,
          code: 'MESSAGE_TOO_LONG',
          message: `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
        };
      }

      return {
        ok: true,
        event: {
          type: 'message:send',
          conversationId: record.conversationId,
          content: trimmed,
        },
      };
    }

    // if (record.type === 'typing:start' || record.type === 'typing:stop') {
    //   const allowedKeys = new Set(['type', 'conversationId']);
    //   if (keys.some((key) => !allowedKeys.has(key))) {
    //     return {
    //       ok: false,
    //       code: 'INVALID_PAYLOAD',
    //       message: `Unexpected fields in ${record.type} payload`,
    //     };
    //   }

    //   if (!isValidUuid(record.conversationId)) {
    //     return {
    //       ok: false,
    //       code: 'INVALID_UUID',
    //       message: 'conversationId must be a valid UUID',
    //     };
    //   }

    //   return {
    //     ok: true,
    //     event: {
    //       type: record.type,
    //       conversationId: record.conversationId,
    //     },
    //   };
    // }

    return {
      ok: false,
      code: 'UNKNOWN_EVENT',
      message: 'Unsupported WebSocket event type',
    };
  }

  private async handleClientMessage(
    client: AuthenticatedSocket,
    rawData: RawData,
  ): Promise<void> {
    const validation = this.parseClientEvent(rawData);
    if (!validation.ok) {
      this.sendEvent(client, {
        type: 'error',
        code: validation.code,
        message: validation.message,
      });
      return;
    }

    const { event } = validation;

    try {
      // SEC-08: check the session again. If auth is down, the socket stays open.
      await this.jwtTokenService.verifyAccessToken(client.accessToken);

      if (event.type === 'message:send') {
        const { message, participantIds } = await this.chatService.sendMessage(
          client.userId,
          event.conversationId,
          event.content,
        );
        this.broadcastNewMessage(participantIds, message);
        return;
      }

      // const conversation = await this.chatService.assertParticipant(
      //   client.userId,
      //   event.conversationId,
      // );

      // const otherUserId =
      //   conversation.userAId.toLowerCase() === client.userId
      //     ? conversation.userBId
      //     : conversation.userAId;

      // this.sendToUsers([otherUserId], {
      //   type: event.type,
      //   conversationId: conversation.id,
      //   userId: client.userId,
      // });
    } catch (error) {
      // The session is over.
      if (error instanceof UnauthorizedException) {
        // 1008 means refused by the rules: close the chat.
        client.close(1008, 'Session ended');
        // Do not send another error.
        return;
      }

      if (error instanceof HttpException) {
        this.sendEvent(client, {
          type: 'error',
          code: `HTTP_${error.getStatus()}`,
          message: error.message,
        });
        return;
      }

      this.logger.error('Failed to process WebSocket event', error);
      this.sendEvent(client, {
        type: 'error',
        code: 'INTERNAL_ERROR',
        message: 'Unable to process WebSocket event',
      });
    }
  }

  private sendToUsers(userIds: readonly string[], event: ServerWsEvent): void {
    const delivered = new Set<AuthenticatedSocket>();

    for (const userId of userIds) {
      const userSockets = this.connections.get(userId.toLowerCase());
      if (!userSockets) {
        continue;
      }

      for (const client of userSockets) {
        if (delivered.has(client)) {
          continue;
        }
        delivered.add(client);
        this.sendEvent(client, event);
      }
    }
  }

  private sendEvent(client: AuthenticatedSocket, event: ServerWsEvent): void {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(event));
    }
  }
}
