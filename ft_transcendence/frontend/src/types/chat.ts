export interface ApiMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt: string | null;
}

export interface ApiConversation {
  id: string;
  userAId: string;
  userBId: string;
  participantId: string;
  lastMessage: ApiMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MessagesPage {
  messages: ApiMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface UserSummary {
  id: string;
  username: string;
  fullName: string;
}

export interface PresenceResponse {
  onlineUserIds: string[];
}

export interface UserSummary {
  id: string;
  username: string;
  fullName: string;
  avatarUrl?: string | null;
}

export type ServerWsEvent =
  | { type: "connected"; userId: string }
  | { type: "message:new"; message: ApiMessage }
  | {
      type: "conversation:read";
      conversationId: string;
      userId: string;
      readAt: string | null;
    }
  | { type: "conversation:deleted"; conversationId: string }
  | { type: "presence:snapshot"; onlineUserIds: string[] }
  | { type: "presence:online"; userId: string }
  | { type: "presence:offline"; userId: string; lastSeenAt: string }
  | { type: "error"; code: string; message: string };