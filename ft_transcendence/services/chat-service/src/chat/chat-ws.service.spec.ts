import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { HttpAdapterHost } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WebSocket, type RawData } from 'ws';
import { JwtTokenService } from '../auth/jwt-token.service.js';
import { ChatWsService } from './chat-ws.service.js';
import type { ChatService } from './chat.service.js';

const TEST_SECRET = 'ws-test-secret';
const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const USER_C = '33333333-3333-4333-8333-333333333333';
const CONV_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function decodeWsData(data: RawData): string {
  if (typeof data === 'string') return data;
  if (Buffer.isBuffer(data)) return data.toString('utf8');
  if (Array.isArray(data)) return Buffer.concat(data).toString('utf8');
  return Buffer.from(data).toString('utf8');
}

function createMessageQueue(ws: WebSocket) {
  const queue: Array<Record<string, unknown>> = [];
  const waiters: Array<(msg: Record<string, unknown>) => void> = [];

  ws.on('message', (data) => {
    const parsed = JSON.parse(decodeWsData(data)) as Record<string, unknown>;
    const waiter = waiters.shift();
    if (waiter) {
      waiter(parsed);
    } else {
      queue.push(parsed);
    }
  });

  return {
    next(): Promise<Record<string, unknown>> {
      const queued = queue.shift();
      if (queued) {
        return Promise.resolve(queued);
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('Timed out waiting for WS message')),
          2000,
        );
        waiters.push((msg) => {
          clearTimeout(timer);
          resolve(msg);
        });
      });
    },
  };
}

function waitForOpen(ws: WebSocket): Promise<void> {
  return new Promise((resolve, reject) => {
    ws.once('open', () => resolve());
    ws.once('error', (err) => reject(err));
  });
}

describe('ChatWsService', () => {
  const servers: Server[] = [];
  const services: ChatWsService[] = [];
  const sockets: WebSocket[] = [];

  afterEach(async () => {
    for (const ws of sockets) {
      ws.close();
    }
    sockets.length = 0;

    for (const service of services) {
      service.onModuleDestroy();
    }
    services.length = 0;

    for (const server of servers) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
    servers.length = 0;
  });

  async function setup(chatServiceOverrides?: Partial<ChatService>) {
    const jwtService = new JwtService({});
    const configService = {
      getOrThrow: () => TEST_SECRET,
    } as unknown as ConfigService;
    const jwtTokenService = new JwtTokenService(jwtService, configService);

    const chatService = {
      sendMessage: vi.fn(),
      assertParticipant: vi.fn(),
      ...chatServiceOverrides,
    } as unknown as ChatService;

    const server = createServer();
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', () => resolve()),
    );
    servers.push(server);

    const wsService = new ChatWsService(
      {} as HttpAdapterHost,
      jwtTokenService,
      chatService,
    );
    wsService.attach(server);
    services.push(wsService);

    const { port } = server.address() as AddressInfo;
    const signToken = (sub: string) =>
      jwtService.signAsync(
        { sub, role: 'FAN' },
        { secret: TEST_SECRET, algorithm: 'HS256' },
      );

    return { port, signToken, chatService, wsService };
  }

  it('rejects unauthenticated WebSocket upgrades with 401', async () => {
    const { port } = await setup();

    const status = await new Promise<number | undefined>((resolve) => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/chat`);
      ws.on('error', () => {
        // Expected when terminating an unauthenticated upgrade.
      });
      ws.once('unexpected-response', (_req, res) => {
        resolve(res.statusCode);
        res.socket.destroy();
      });
      ws.once('open', () => {
        resolve(200);
        ws.close();
      });
    });

    expect(status).toBe(401);
  });

  it('persists before broadcast and delivers only to authorized participants', async () => {
    const callOrder: string[] = [];
    const sendMessageSpy = vi.fn(
      async (userId: string, convId: string, content: string) => {
        callOrder.push('persist');
        return {
          message: {
            id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
            conversationId: convId,
            senderId: userId,
            content,
            createdAt: new Date().toISOString(),
            readAt: null,
          },
          participantIds: [USER_A, USER_B] as [string, string],
        };
      },
    );
    const { port, signToken } = await setup({
      sendMessage: sendMessageSpy,
    });

    const [tokA, tokB, tokC] = await Promise.all([
      signToken(USER_A),
      signToken(USER_B),
      signToken(USER_C),
    ]);

    const wsA = new WebSocket(`ws://127.0.0.1:${port}/ws/chat?token=${tokA}`);
    const wsB = new WebSocket(`ws://127.0.0.1:${port}/ws/chat?token=${tokB}`);
    const wsC = new WebSocket(`ws://127.0.0.1:${port}/ws/chat?token=${tokC}`);
    const qA = createMessageQueue(wsA);
    const qB = createMessageQueue(wsB);
    const qC = createMessageQueue(wsC);
    sockets.push(wsA, wsB, wsC);

    await Promise.all([
      waitForOpen(wsA),
      waitForOpen(wsB),
      waitForOpen(wsC),
    ]);
    await Promise.all([qA.next(), qB.next(), qC.next()]);

    let cReceived = false;
    wsC.on('message', () => {
      cReceived = true;
    });

    const msgAPromise = qA.next();
    const msgBPromise = qB.next();

    wsA.send(
      JSON.stringify({
        type: 'message:send',
        conversationId: CONV_ID,
        content: 'Hi B',
      }),
    );

    const [evA, evB] = await Promise.all([msgAPromise, msgBPromise]);
    expect(callOrder).toEqual(['persist']);
    expect(sendMessageSpy).toHaveBeenCalledWith(USER_A, CONV_ID, 'Hi B');
    expect(evA.type).toBe('message:new');
    expect(evB.type).toBe('message:new');

    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(cReceived).toBe(false);
  });

  it('handles malformed JSON, sender impersonation, and unauthorized access safely', async () => {
    const { port, signToken } = await setup({
      sendMessage: vi.fn().mockRejectedValue(
        new ForbiddenException('You are not a participant in this conversation'),
      ),
    });

    const tokA = await signToken(USER_A);
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/chat?token=${tokA}`);
    const q = createMessageQueue(ws);
    sockets.push(ws);

    await waitForOpen(ws);
    await q.next();

    ws.send('{not valid json');
    expect(await q.next()).toMatchObject({
      type: 'error',
      code: 'INVALID_JSON',
    });

    ws.send(
      JSON.stringify({
        type: 'message:send',
        conversationId: CONV_ID,
        content: 'spoof',
        senderId: USER_B,
      }),
    );
    expect(await q.next()).toMatchObject({
      type: 'error',
      code: 'INVALID_PAYLOAD',
    });

    ws.send(
      JSON.stringify({
        type: 'message:send',
        conversationId: CONV_ID,
        content: '   ',
      }),
    );
    expect(await q.next()).toMatchObject({
      type: 'error',
      code: 'EMPTY_MESSAGE',
    });

    ws.send(
      JSON.stringify({
        type: 'message:send',
        conversationId: CONV_ID,
        content: 'x'.repeat(4001),
      }),
    );
    expect(await q.next()).toMatchObject({
      type: 'error',
      code: 'MESSAGE_TOO_LONG',
    });

    ws.send(
      JSON.stringify({
        type: 'message:send',
        conversationId: CONV_ID,
        content: 'hello stranger',
      }),
    );
    expect(await q.next()).toMatchObject({
      type: 'error',
      code: 'HTTP_403',
    });
  });
});
