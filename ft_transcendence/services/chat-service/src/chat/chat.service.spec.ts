import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { ChatService } from './chat.service.js';
import { MAX_MESSAGE_LENGTH } from './chat.types.js';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const USER_C = '33333333-3333-4333-8333-333333333333';
const CONV_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function makeConversation(userAId = USER_A, userBId = USER_B) {
  return {
    id: CONV_ID,
    userAId,
    userBId,
    createdAt: new Date('2026-01-01T10:00:00.000Z'),
    updatedAt: new Date('2026-01-01T10:00:00.000Z'),
  };
}

function createPrismaMock() {
  return {
    conversation: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    message: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
      groupBy: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };
}

describe('ChatService', () => {
  it('orders participant UUIDs canonically and rejects self-conversations', () => {
    const prisma = createPrismaMock();
    const service = new ChatService(prisma as unknown as PrismaService);

    expect(service.canonicalPair(USER_B, USER_A)).toEqual([USER_A, USER_B]);
    expect(service.canonicalPair(USER_A.toUpperCase(), USER_B)).toEqual([
      USER_A,
      USER_B,
    ]);
    expect(() => service.canonicalPair(USER_A, USER_A)).toThrow(
      BadRequestException,
    );
  });

  it('throws NotFound when conversation does not exist', async () => {
    const prisma = createPrismaMock();
    prisma.conversation.findUnique.mockResolvedValue(null);
    const service = new ChatService(prisma as unknown as PrismaService);

    await expect(service.getConversationById(USER_A, CONV_ID)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws Forbidden when non-participant tries to read or send', async () => {
    const prisma = createPrismaMock();
    prisma.conversation.findUnique.mockResolvedValue(makeConversation());
    const service = new ChatService(prisma as unknown as PrismaService);

    await expect(service.getConversationById(USER_C, CONV_ID)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.getMessages(USER_C, CONV_ID)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(
      service.sendMessage(USER_C, CONV_ID, 'sneaky'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects empty, whitespace-only, and over-length messages', async () => {
    const prisma = createPrismaMock();
    prisma.conversation.findUnique.mockResolvedValue(makeConversation());
    const service = new ChatService(prisma as unknown as PrismaService);

    await expect(service.sendMessage(USER_A, CONV_ID, '')).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.sendMessage(USER_A, CONV_ID, '   \n\t ')).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      service.sendMessage(USER_A, CONV_ID, 'a'.repeat(MAX_MESSAGE_LENGTH + 1)),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('persists messages with the authenticated sender ID in a transaction', async () => {
    const prisma = createPrismaMock();
    prisma.conversation.findUnique.mockResolvedValue(makeConversation());

    const createdAt = new Date('2026-01-01T10:05:00.000Z');
    const tx = {
      message: {
        create: vi.fn().mockResolvedValue({
          id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          conversationId: CONV_ID,
          senderId: USER_A,
          content: 'Hello',
          createdAt,
          readAt: null,
        }),
      },
      conversation: {
        update: vi.fn().mockResolvedValue(makeConversation()),
      },
    };
    prisma.$transaction.mockImplementation(
      (callback: (trx: typeof tx) => Promise<unknown>) => callback(tx),
    );

    const service = new ChatService(prisma as unknown as PrismaService);
    const result = await service.sendMessage(
      USER_A.toUpperCase(),
      CONV_ID,
      '  Hello  ',
    );

    expect(tx.message.create).toHaveBeenCalledWith({
      data: {
        conversationId: CONV_ID,
        senderId: USER_A,
        content: 'Hello',
      },
    });
    expect(tx.conversation.update).toHaveBeenCalledWith({
      where: { id: CONV_ID },
      data: { updatedAt: createdAt },
    });
    expect(result.message.senderId).toBe(USER_A);
    expect(result.participantIds).toEqual([USER_A, USER_B]);
  });

  it('returns paginated messages in chronological order', async () => {
    const prisma = createPrismaMock();
    prisma.conversation.findUnique.mockResolvedValue(makeConversation());
    prisma.message.findMany.mockResolvedValue([
      {
        id: '33333333-3333-4333-8333-333333333333',
        conversationId: CONV_ID,
        senderId: USER_B,
        content: 'Third',
        createdAt: new Date('2026-01-01T10:03:00.000Z'),
        readAt: null,
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        conversationId: CONV_ID,
        senderId: USER_A,
        content: 'Second',
        createdAt: new Date('2026-01-01T10:02:00.000Z'),
        readAt: null,
      },
      {
        id: '11111111-1111-4111-8111-111111111111',
        conversationId: CONV_ID,
        senderId: USER_A,
        content: 'First',
        createdAt: new Date('2026-01-01T10:01:00.000Z'),
        readAt: null,
      },
    ]);

    const service = new ChatService(prisma as unknown as PrismaService);
    const page = await service.getMessages(USER_A, CONV_ID, 2);

    expect(page.hasMore).toBe(true);
    expect(page.messages.map((m) => m.content)).toEqual(['Second', 'Third']);
    expect(page.nextCursor).toBe('22222222-2222-4222-8222-222222222222');
  });
});
