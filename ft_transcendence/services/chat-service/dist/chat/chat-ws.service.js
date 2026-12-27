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
import { HttpException, Injectable, Logger, } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { WebSocket, WebSocketServer } from 'ws';
import { isValidUuid } from '../auth/auth.types.js';
import { JwtTokenService } from '../auth/jwt-token.service.js';
import { ChatService } from './chat.service.js';
import { MAX_MESSAGE_LENGTH, } from './chat.types.js';
const WS_CHAT_PATH = '/ws/chat';
const WS_MAX_PAYLOAD_BYTES = 16 * 1024;
const WS_HEARTBEAT_INTERVAL_MS = 30_000;
let ChatWsService = ChatWsService_1 = class ChatWsService {
    httpAdapterHost;
    jwtTokenService;
    chatService;
    logger = new Logger(ChatWsService_1.name);
    connections = new Map();
    wss = null;
    httpServer = null;
    upgradeHandler = null;
    heartbeatTimer = null;
    constructor(httpAdapterHost, jwtTokenService, chatService) {
        this.httpAdapterHost = httpAdapterHost;
        this.jwtTokenService = jwtTokenService;
        this.chatService = chatService;
    }
    onApplicationBootstrap() {
        const adapter = this.httpAdapterHost.httpAdapter;
        if (!adapter) {
            return;
        }
        const server = adapter.getHttpServer();
        if (!server || typeof server.on !== 'function') {
            return;
        }
        this.attach(server);
    }
    attach(server) {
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
                }
            }
        }, WS_HEARTBEAT_INTERVAL_MS);
        this.heartbeatTimer.unref();
    }
    onModuleDestroy() {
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
    getOnlineUserIds(requestedIds) {
        if (!requestedIds) {
            return Array.from(this.connections.keys());
        }
        const result = [];
        for (const id of requestedIds) {
            const normalized = id.trim().toLowerCase();
            const sockets = this.connections.get(normalized);
            if (sockets && sockets.size > 0) {
                result.push(normalized);
            }
        }
        return result;
    }
    broadcastNewMessage(participantIds, message) {
        this.sendToUsers(participantIds, {
            type: 'message:new',
            message,
        });
    }
    broadcastConversationRead(participantIds, conversationId, readerUserId, readAt) {
        const normalizedReader = readerUserId.toLowerCase();
        const otherParticipants = participantIds.filter((id) => id.toLowerCase() !== normalizedReader);
        this.sendToUsers(otherParticipants, {
            type: 'conversation:read',
            conversationId,
            userId: normalizedReader,
            readAt,
        });
    }
    broadcastConversationDeleted(participantIds, conversationId) {
        this.sendToUsers(participantIds, {
            type: 'conversation:deleted',
            conversationId,
        });
    }
    broadcastPresenceOnline(userId) {
        this.broadcastAll({
            type: 'presence:online',
            userId,
        });
    }
    broadcastPresenceOffline(userId, lastSeenAt) {
        this.broadcastAll({
            type: 'presence:offline',
            userId,
            lastSeenAt,
        });
    }
    async handleUpgrade(request, socket, head) {
        let url;
        try {
            url = new URL(request.url ?? '', 'http://localhost');
        }
        catch {
            this.rejectUpgrade(socket, 400, 'Bad Request');
            return;
        }
        if (url.pathname !== WS_CHAT_PATH) {
            return;
        }
        const token = this.jwtTokenService.extractBearerToken(request.headers.authorization) ??
            url.searchParams.get('token');
        if (!token) {
            this.rejectUpgrade(socket, 401, 'Unauthorized');
            return;
        }
        let userId;
        try {
            const user = await this.jwtTokenService.verifyAccessToken(token);
            userId = user.id.toLowerCase();
        }
        catch {
            this.rejectUpgrade(socket, 401, 'Unauthorized');
            return;
        }
        if (socket.destroyed || !this.wss) {
            return;
        }
        this.wss.handleUpgrade(request, socket, head, (ws) => {
            const client = ws;
            client.userId = userId;
            client.isAlive = true;
            this.registerConnection(client);
        });
    }
    rejectUpgrade(socket, status, text) {
        if (!socket.destroyed) {
            socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${text}`);
            socket.destroy();
        }
    }
    registerConnection(client) {
        let userSockets = this.connections.get(client.userId);
        const wasOffline = !userSockets || userSockets.size === 0;
        if (!userSockets) {
            userSockets = new Set();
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
        this.sendEvent(client, {
            type: 'presence:snapshot',
            onlineUserIds: Array.from(this.connections.keys()),
        });
        if (wasOffline) {
            this.broadcastPresenceOnline(client.userId);
        }
    }
    removeConnection(client) {
        const userSockets = this.connections.get(client.userId);
        if (!userSockets) {
            return;
        }
        userSockets.delete(client);
        if (userSockets.size === 0) {
            this.connections.delete(client.userId);
            this.broadcastPresenceOffline(client.userId, new Date().toISOString());
        }
    }
    decodeRawData(rawData) {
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
    parseClientEvent(rawData) {
        let parsed;
        try {
            parsed = JSON.parse(this.decodeRawData(rawData));
        }
        catch {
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
        const record = parsed;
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
        return {
            ok: false,
            code: 'UNKNOWN_EVENT',
            message: 'Unsupported WebSocket event type',
        };
    }
    async handleClientMessage(client, rawData) {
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
            if (event.type === 'message:send') {
                const { message, participantIds } = await this.chatService.sendMessage(client.userId, event.conversationId, event.content);
                this.broadcastNewMessage(participantIds, message);
            }
        }
        catch (error) {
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
    broadcastAll(event) {
        const delivered = new Set();
        for (const sockets of this.connections.values()) {
            for (const client of sockets) {
                if (delivered.has(client)) {
                    continue;
                }
                delivered.add(client);
                this.sendEvent(client, event);
            }
        }
    }
    sendToUsers(userIds, event) {
        const delivered = new Set();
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
    sendEvent(client, event) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(event));
        }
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