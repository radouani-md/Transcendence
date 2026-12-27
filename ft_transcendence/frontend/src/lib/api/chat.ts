import type {
  ApiConversation,
  ApiMessage,
  MessagesPage,
  PresenceResponse,
  UserSummary,
} from "@/types/chat";

export const CHAT_API_URL =
  process.env.NEXT_PUBLIC_CHAT_API_URL ?? "/api/chat";

export function resolveChatWsUrl(): string {
  if (process.env.NEXT_PUBLIC_CHAT_WS_URL) {
    return process.env.NEXT_PUBLIC_CHAT_WS_URL;
  }
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${window.location.host}/ws/chat`;
  }
  return "wss://localhost:8443/ws/chat";
}

export function buildChatWsUrl(token: string): string {
  return `${resolveChatWsUrl()}?token=${encodeURIComponent(token)}`;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) {
      return body.message.join(", ");
    }
    if (typeof body.message === "string" && body.message.length > 0) {
      return body.message;
    }
  } catch {
    // Ignore non-JSON error body.
  }
  return `Request failed (${response.status})`;
}

export async function getConversations(
  token: string,
  signal?: AbortSignal,
): Promise<ApiConversation[]> {
  const response = await fetch(`${CHAT_API_URL}/conversations`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as ApiConversation[];
}

export async function createOrGetConversation(
  token: string,
  participantId: string,
): Promise<ApiConversation> {
  const response = await fetch(`${CHAT_API_URL}/conversations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ participantId }),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as ApiConversation;
}

export async function getConversationMessages(
  token: string,
  conversationId: string,
  options?: { limit?: number; cursor?: string | null; signal?: AbortSignal },
): Promise<MessagesPage> {
  const limit = options?.limit ?? 50;
  const cursorPart = options?.cursor
    ? `&cursor=${encodeURIComponent(options.cursor)}`
    : "";

  const response = await fetch(
    `${CHAT_API_URL}/conversations/${conversationId}/messages?limit=${limit}${cursorPart}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: options?.signal,
    },
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as MessagesPage;
}

export async function sendMessageRest(
  token: string,
  conversationId: string,
  content: string,
): Promise<ApiMessage> {
  const response = await fetch(
    `${CHAT_API_URL}/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content }),
    },
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return (await response.json()) as ApiMessage;
}

export async function markConversationAsRead(
  token: string,
  conversationId: string,
): Promise<boolean> {
  const response = await fetch(
    `${CHAT_API_URL}/conversations/${conversationId}/read`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.ok;
}

export async function deleteConversationApi(
  token: string,
  conversationId: string,
): Promise<void> {
  const response = await fetch(
    `${CHAT_API_URL}/conversations/${conversationId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
}

export async function getOnlinePresence(
  token: string,
  userIds: string[],
  signal?: AbortSignal,
): Promise<string[]> {
  const normalized = Array.from(
    new Set(
      userIds
        .map((id) => id.trim().toLowerCase())
        .filter((id) => id.length > 0),
    ),
  );

  if (normalized.length === 0) return [];

  const query = encodeURIComponent(normalized.join(","));
  const response = await fetch(`${CHAT_API_URL}/presence?userIds=${query}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });

  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as PresenceResponse;
  return (data.onlineUserIds ?? []).map((id) => id.toLowerCase());
}

export async function resolveUsersBatch(
  token: string,
  userIds: string[],
  signal?: AbortSignal,
): Promise<Record<string, UserSummary>> {
  if (userIds.length === 0) return {};

  const usersResponse = await fetch("/auth/users/batch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ userIds }),
    signal,
  });

  if (!usersResponse.ok) {
    return {};
  }

  const summaries = (await usersResponse.json()) as UserSummary[];
  const mapped: Record<string, UserSummary> = {};
  for (const summary of summaries) {
    mapped[summary.id.toLowerCase()] = summary;
  }
  return mapped;
}