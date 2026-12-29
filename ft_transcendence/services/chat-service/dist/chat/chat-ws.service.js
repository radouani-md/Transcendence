var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ChatWsService_1;
import { HttpException, Injectable, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { WebSocket, WebSocketServer } from 'ws';
import { isValidUuid } from '../auth/auth.types.js';
import { JwtTokenService } from '../auth/jwt-token.service.js';
import { ChatService } from './chat.service.js';
import { MAX_MESSAGE_LENGTH } from './chat.types.js';
let ChatWsService = ChatWsService_1 = class ChatWsService {
    host;
    jwt;
    chat;
    logger = new Logger(ChatWsService_1.name);
    connections = new Map();
    wss;
    server;
    heartbeat;
    constructor(host, jwt, chat) {
        this.host = host;
        this.jwt = jwt;
        this.chat = chat;
    }
    onApplicationBootstrap() {
        const server = this.host.httpAdapter?.getHttpServer();
        if (typeof server?.on === 'function')
            this.attach(server);
    }
    attach(server) {
        if (this.wss)
            return;
        this.server = server;
        this.wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
        server.on('upgrade', this.onUpgrade);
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
    getOnlineUserIds(ids) {
        if (!ids)
            return [...this.connections.keys()];
        return ids.map((id) => id.trim().toLowerCase()).filter((id) => this.connections.has(id));
    }
    broadcastNewMessage(participants, message) {
        this.sendToUsers(participants, { type: 'message:new', message });
    }
    broadcastConversationRead(participants, conversationId, readerId, readAt) {
        const userId = readerId.toLowerCase();
        const others = participants.filter((id) => id.toLowerCase() !== userId);
        this.sendToUsers(others, { type: 'conversation:read', conversationId, userId, readAt });
    }
    broadcastConversationDeleted(participants, conversationId) {
        this.sendToUsers(participants, { type: 'conversation:deleted', conversationId });
    }
    onUpgrade = async (req, socket, head) => {
        let url;
        try {
            url = new URL(req.url ?? '', 'http://localhost');
        }
        catch {
            return this.reject(socket, 400, 'Bad Request');
        }
        if (url.pathname !== '/ws/chat')
            return;
        const token = this.jwt.extractBearerToken(req.headers.authorization) ?? url.searchParams.get('token');
        if (!token)
            return this.reject(socket, 401, 'Unauthorized');
        let userId;
        try {
            userId = (await this.jwt.verifyAccessToken(token)).id.toLowerCase();
        }
        catch {
            return this.reject(socket, 401, 'Unauthorized');
        }
        if (socket.destroyed)
            return;
        this.wss?.handleUpgrade(req, socket, head, (ws) => this.register(Object.assign(ws, { userId, isAlive: true })));
    };
    reject(socket, status, text) {
        if (socket.destroyed)
            return;
        socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${text}`);
        socket.destroy();
    }
    register(client) {
        const { userId } = client;
        const wasOffline = !this.connections.has(userId);
        const sockets = this.connections.get(userId) ?? new Set();
        this.connections.set(userId, sockets.add(client));
        client.on('pong', () => (client.isAlive = true));
        client.on('message', (data) => void this.onMessage(client, data));
        client.on('close', () => this.remove(client));
        client.on('error', () => this.remove(client));
        this.send(client, { type: 'connected', userId });
        this.send(client, { type: 'presence:snapshot', onlineUserIds: this.getOnlineUserIds() });
        if (wasOffline)
            this.broadcastAll({ type: 'presence:online', userId });
    }
    remove(client) {
        const { userId } = client;
        const sockets = this.connections.get(userId);
        if (!sockets)
            return;
        sockets.delete(client);
        if (sockets.size > 0)
            return;
        this.connections.delete(userId);
        this.broadcastAll({ type: 'presence:offline', userId, lastSeenAt: new Date().toISOString() });
    }
    async onMessage(client, data) {
        const fail = (code, message) => this.send(client, { type: 'error', code, message });
        let body;
        try {
            body = JSON.parse(data.toString());
        }
        catch {
            return fail('INVALID_JSON', 'Invalid JSON payload');
        }
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
            return fail('INVALID_PAYLOAD', 'WebSocket payload must be a JSON object');
        }
        const { type, conversationId, content, ...extra } = body;
        if (type !== 'message:send')
            return fail('UNKNOWN_EVENT', 'Unsupported WebSocket event type');
        if (Object.keys(extra).length)
            return fail('INVALID_PAYLOAD', 'Unexpected fields in message:send payload');
        if (!isValidUuid(conversationId))
            return fail('INVALID_UUID', 'conversationId must be a valid UUID');
        if (typeof content !== 'string')
            return fail('INVALID_CONTENT', 'Message content must be a string');
        const text = content.trim();
        if (!text)
            return fail('EMPTY_MESSAGE', 'Message content cannot be empty');
        if (text.length > MAX_MESSAGE_LENGTH) {
            return fail('MESSAGE_TOO_LONG', `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
        }
        try {
            const { message, participantIds } = await this.chat.sendMessage(client.userId, conversationId, text);
            this.broadcastNewMessage(participantIds, message);
        }
        catch (error) {
            if (error instanceof HttpException)
                return fail(`HTTP_${error.getStatus()}`, error.message);
            this.logger.error('Failed to process WebSocket event', error);
            fail('INTERNAL_ERROR', 'Unable to process WebSocket event');
        }
    }
    allClients() {
        return [...this.connections.values()].flatMap((set) => [...set]);
    }
    broadcastAll(event) {
        this.allClients().forEach((c) => this.send(c, event));
    }
    sendToUsers(ids, event) {
        for (const id of new Set(ids.map((i) => i.toLowerCase()))) {
            this.connections.get(id)?.forEach((c) => this.send(c, event));
        }
    }
    send(client, event) {
        if (client.readyState === WebSocket.OPEN)
            client.send(JSON.stringify(event));
    }
};
ChatWsService = ChatWsService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [HttpAdapterHost,
        JwtTokenService,
        ChatService])
], ChatWsService);
export { ChatWsService };
//# sourceMappingURL=chat-ws.service.js.map