import { HttpException, Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { IncomingMessage, Server } from 'node:http';
import type { Duplex } from 'node:stream';
import { WebSocket, WebSocketServer, type RawData } from 'ws';
import { isValidUuid } from '../auth/auth.types.js';
import { JwtTokenService } from '../auth/jwt-token.service.js';
import { ChatService } from './chat.service.js';
import { MAX_MESSAGE_LENGTH, type MessageDto, type ServerWsEvent } from './chat.types.js';

type Client = WebSocket & { userId: string; isAlive: boolean };
type Pair = readonly [string, string];

@Injectable()
export class ChatWsService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(ChatWsService.name);
  private readonly connections = new Map<string, Set<Client>>();
  private wss?: WebSocketServer;
  private server?: Server;
  private heartbeat?: ReturnType<typeof setInterval>;

  constructor(
    private readonly host: HttpAdapterHost,
    private readonly jwt: JwtTokenService,
    private readonly chat: ChatService,
  ) {}

  // ---------- bdya w salya ----------

  onApplicationBootstrap() {
    const server = this.host.httpAdapter?.getHttpServer() as Server | undefined;
    if (typeof server?.on === 'function') this.attach(server);
  }

  attach(server: Server) {
    if (this.wss) return;
    this.server = server;
    this.wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
    server.on('upgrade', this.onUpgrade);

    // kol 30s: li ma jawbch kayt9te3
    this.heartbeat = setInterval(() => {
      for (const client of this.allClients()) {
        if (!client.isAlive) {
          client.terminate();
          continue;
        }
        client.isAlive = false;
        client.ping();
      }
    }, 30_000);
    this.heartbeat.unref();
  }

  onModuleDestroy() {
    clearInterval(this.heartbeat);
    this.server?.off('upgrade', this.onUpgrade);
    this.allClients().forEach((c) => c.close(1001, 'Server shutting down'));
    this.connections.clear();
    this.wss?.close();
    this.wss = undefined;
  }

  // ---------- public API ----------

  getOnlineUserIds(ids?: readonly string[]): string[] {
    if (!ids) return [...this.connections.keys()];
    return ids.map((id) => id.trim().toLowerCase()).filter((id) => this.connections.has(id));
  }

  broadcastNewMessage(participants: Pair, message: MessageDto) {
    this.sendToUsers(participants, { type: 'message:new', message });
  }

  broadcastConversationRead(participants: Pair, conversationId: string, readerId: string, readAt: string) {
    const userId = readerId.toLowerCase();
    const others = participants.filter((id) => id.toLowerCase() !== userId);
    this.sendToUsers(others, { type: 'conversation:read', conversationId, userId, readAt });
  }

  broadcastConversationDeleted(participants: Pair, conversationId: string) {
    this.sendToUsers(participants, { type: 'conversation:deleted', conversationId });
  }

  // ---------- connexion ----------

  private readonly onUpgrade = async (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    let url: URL;
    try {
      url = new URL(req.url ?? '', 'http://localhost');
    } catch {
      return this.reject(socket, 400, 'Bad Request');
    }
    if (url.pathname !== '/ws/chat') return;

    const token =
      this.jwt.extractBearerToken(req.headers.authorization) ?? url.searchParams.get('token');
    if (!token) return this.reject(socket, 401, 'Unauthorized');

    let userId: string;
    try {
      userId = (await this.jwt.verifyAccessToken(token)).id.toLowerCase();
    } catch {
      return this.reject(socket, 401, 'Unauthorized');
    }
    if (socket.destroyed) return;

    this.wss?.handleUpgrade(req, socket, head, (ws) =>
      this.register(Object.assign(ws, { userId, isAlive: true })),
    );
  };

  private reject(socket: Duplex, status: number, text: string) {
    if (socket.destroyed) return;
    socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${text}`);
    socket.destroy();
  }

  private register(client: Client) {
    const { userId } = client;
    const wasOffline = !this.connections.has(userId);
    const sockets = this.connections.get(userId) ?? new Set<Client>();
    this.connections.set(userId, sockets.add(client));

    client.on('pong', () => (client.isAlive = true));
    client.on('message', (data) => void this.onMessage(client, data));
    client.on('close', () => this.remove(client));
    client.on('error', () => this.remove(client));

    this.send(client, { type: 'connected', userId });
    this.send(client, { type: 'presence:snapshot', onlineUserIds: this.getOnlineUserIds() });
    if (wasOffline) this.broadcastAll({ type: 'presence:online', userId });
  }

  private remove(client: Client) {
    const { userId } = client;
    const sockets = this.connections.get(userId);
    if (!sockets) return;
    sockets.delete(client);
    if (sockets.size > 0) return;
    this.connections.delete(userId);
    this.broadcastAll({ type: 'presence:offline', userId, lastSeenAt: new Date().toISOString() });
  }

  // ---------- messages ----------

  private async onMessage(client: Client, data: RawData) {
    const fail = (code: string, message: string) =>
      this.send(client, { type: 'error', code, message });

    let body: unknown;
    try {
      // maxPayload w binaryType par défaut: data kayji Buffer
      body = JSON.parse(data.toString());
    } catch {
      return fail('INVALID_JSON', 'Invalid JSON payload');
    }
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      return fail('INVALID_PAYLOAD', 'WebSocket payload must be a JSON object');
    }

    const { type, conversationId, content, ...extra } = body as Record<string, unknown>;
    if (type !== 'message:send') return fail('UNKNOWN_EVENT', 'Unsupported WebSocket event type');
    if (Object.keys(extra).length) return fail('INVALID_PAYLOAD', 'Unexpected fields in message:send payload');
    if (!isValidUuid(conversationId)) return fail('INVALID_UUID', 'conversationId must be a valid UUID');
    if (typeof content !== 'string') return fail('INVALID_CONTENT', 'Message content must be a string');

    const text = content.trim();
    if (!text) return fail('EMPTY_MESSAGE', 'Message content cannot be empty');
    if (text.length > MAX_MESSAGE_LENGTH) {
      return fail('MESSAGE_TOO_LONG', `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
    }

    try {
      const { message, participantIds } = await this.chat.sendMessage(client.userId, conversationId, text);
      this.broadcastNewMessage(participantIds, message);
    } catch (error) {
      if (error instanceof HttpException) return fail(`HTTP_${error.getStatus()}`, error.message);
      this.logger.error('Failed to process WebSocket event', error);
      fail('INTERNAL_ERROR', 'Unable to process WebSocket event');
    }
  }

  // ---------- sifat ----------

  private allClients(): Client[] {
    return [...this.connections.values()].flatMap((set) => [...set]);
  }

  private broadcastAll(event: ServerWsEvent) {
    this.allClients().forEach((c) => this.send(c, event));
  }

  private sendToUsers(ids: readonly string[], event: ServerWsEvent) {
    for (const id of new Set(ids.map((i) => i.toLowerCase()))) {
      this.connections.get(id)?.forEach((c) => this.send(c, event));
    }
  }

  private send(client: Client, event: ServerWsEvent) {
    if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(event));
  }
}