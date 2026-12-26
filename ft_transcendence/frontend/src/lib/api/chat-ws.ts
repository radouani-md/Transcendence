import type { ServerWsEvent } from "@/types/chat";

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

export interface ConnectChatSocketOptions {
  token: string;
  onEvent: (event: ServerWsEvent) => void;
  onError?: (event: Event) => void;
  onClose?: (event: CloseEvent) => void;
}

export function connectChatSocket({
  token,
  onEvent,
  onError,
  onClose,
}: ConnectChatSocketOptions): WebSocket {
  const ws = new WebSocket(buildChatWsUrl(token));

  ws.onmessage = (event) => {
    let data: ServerWsEvent;

    try {
      data = JSON.parse(String(event.data)) as ServerWsEvent;
    } catch {
      return;
    }

    onEvent(data);
  };

  if (onError) {
    ws.onerror = onError;
  }

  if (onClose) {
    ws.onclose = onClose;
  }

  return ws;
}

export function sendWsMessage(
  ws: WebSocket | null,
  conversationId: string,
  content: string,
): boolean {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    return false;
  }

  ws.send(
    JSON.stringify({
      type: "message:send",
      conversationId,
      content,
    }),
  );

  return true;
}