export const MAX_MESSAGE_LENGTH = 4000;
export const DEFAULT_MESSAGES_LIMIT = 50;
export const MAX_MESSAGES_LIMIT = 100;

export interface MessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt: string | null;
}

export interface ConversationDto {
  id: string;
  userAId: string;
  userBId: string;
  participantId: string;
  lastMessage: MessageDto | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MessagesPageDto {
  messages: MessageDto[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface MarkReadResultDto {
  conversationId: string;
  readAt: string;
  updatedCount: number;
}

export interface PresenceResponseDto {
  onlineUserIds: string[];
}

export type ClientWsEvent =
  | {
      type: 'message:send';
      conversationId: string;
      content: string;
    }

export type ServerWsEvent =
  | {
      type: 'connected';
      userId: string;
    }
  | {
      type: 'message:new';
      message: MessageDto;
    }
  | {
      type: 'conversation:read';
      conversationId: string;
      userId: string;
      readAt: string;
    }
  | {
      type: 'conversation:deleted';
      conversationId: string;
    }
  | {
      type: 'presence:snapshot';
      onlineUserIds: string[];
    }
  | {
      type: 'presence:online';
      userId: string;
    }
  | {
      type: 'presence:offline';
      userId: string;
      lastSeenAt: string;
    }
  | {
      type: 'error';
      code: string;
      message: string;
    };