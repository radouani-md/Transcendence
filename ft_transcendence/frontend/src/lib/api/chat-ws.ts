import type { ServerWsEvent } from "@/types/chat";
import { useEffect, useSyncExternalStore } from "react";

let socket: WebSocket | null = null;
let online = new Set<string>();
const EMPTY = new Set<string>();
const eventListeners = new Set<(e: ServerWsEvent) => void>();
const onlineListeners = new Set<() => void>();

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

function setOnline(next: Set<string>) {
  online = next;
  onlineListeners.forEach((l) => l());
}

export function useChatConnection(token: string | null | undefined) {
  useEffect(() => {
    if (!token) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    const connect = () => {
      socket = connectChatSocket({
        token,
        onEvent: (e) => {
          if (e.type === "presence:snapshot") setOnline(new Set(e.onlineUserIds.map((id) => id.toLowerCase())));
          if (e.type === "presence:online") setOnline(new Set(online).add(e.userId.toLowerCase()));
          if (e.type === "presence:offline")
            setOnline(new Set([...online].filter((id) => id !== e.userId.toLowerCase())));
          eventListeners.forEach((l) => l(e));
        },
        onClose: () => {
          if (!stopped) timer = setTimeout(connect, 3000);
        },
      });
    };
    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close();
      socket = null;
      setOnline(new Set());
    };
  }, [token]);
}

export function subscribeChat(listener: (e: ServerWsEvent) => void) {
  eventListeners.add(listener);
  return () => void eventListeners.delete(listener);
}

export const sendChat = (conversationId: string, content: string) =>
  sendWsMessage(socket, conversationId, content);

function subscribeOnline(listener: () => void) {
  onlineListeners.add(listener);
  return () => void onlineListeners.delete(listener);
}

export const useOnlineUsers = () =>
  useSyncExternalStore(subscribeOnline, () => online, () => EMPTY);