
"use client";

import { ArrowLeft, CheckCheck, MessagesSquare, MoreVertical, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { Avatar, AvatarFallback } from "@/components/components-chat/avatar";
import { Button } from "@/components/components-chat/button";
import { Input } from "@/components/components-chat/input";
import { ScrollArea } from "@/components/components-chat/scroll-area";
import { Separator } from "@/components/components-chat/separator";
import { useAuth } from "@/context/AuthContext";
import {
  deleteConversationApi, getConversationMessages, getConversations, getOnlinePresence,
  markConversationAsRead, resolveUsersBatch, sendMessageRest,
} from "@/lib/api/chat";
import { connectChatSocket, sendWsMessage } from "@/lib/api/chat-ws";
import type { ApiConversation, ApiMessage, UserSummary } from "@/types/chat";

const MAX_LENGTH = 4000;
const BOX = "flex h-[calc(100dvh-188px)] min-h-0 w-full rounded-xl border border-gray-200 bg-white lg:h-[calc(100dvh-80px)]";
const FOCUS = "focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0";

const lower = (value: string) => value.toLowerCase();
const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

function syncUrl(userId: string | null) {
  const url = new URL(window.location.href);
  ["conversationId", "participantId", "userId"].forEach((key) => url.searchParams.delete(key));
  if (userId) url.searchParams.set("userId", userId);
  window.history.replaceState(window.history.state, "", url.toString());
}

function UserAvatar({ name, online, rtl }: { name: string; online?: boolean; rtl: boolean }) {
  return (
    <div className="relative shrink-0">
      <Avatar>
        <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      {online && <span className={`absolute bottom-0 ${rtl ? "left-0" : "right-0"} h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white`} />}
    </div>
  );
}

const Hint = ({ children }: { children: string }) => (
  <p className="p-3 text-center text-sm text-gray-500">{children}</p>
);

export default function Chat() {
  const t = useTranslations("Chat");
  const rtl = useLocale() === "ar";

  const { user, accessToken, isAuthenticated, isLoading: authLoading } = useAuth();
  const params = useSearchParams();
  const conversationParam = params.get("conversationId");
  const targetUserId = (params.get("userId") ?? params.get("participantId"))?.toLowerCase();
  const myId = user ? lower(user.id) : null;

  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [users, setUsers] = useState<Record<string, UserSummary>>({});
  const [online, setOnline] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [search, setSearch] = useState("");
  const [input, setInput] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<string | null>(null);
  const userRef = useRef<string | null>(null);
  const autoScrollRef = useRef(true);
  const autoOpenedRef = useRef<string | null>(null);

  const getName = (id: string) => {
    const found = users[lower(id)];
    return found ? found.fullName || found.username : `User ${id.slice(0, 8)}`;
  };
  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const selectedName = selected ? getName(selected.participantId) : null;

  useEffect(() => {
    selectedRef.current = selectedId;
    userRef.current = myId;
  }, [selectedId, myId]);

  useEffect(() => {
    if (autoScrollRef.current) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const markRead = useCallback(async (id: string) => {
    if (!accessToken) return;
    try {
      if (await markConversationAsRead(accessToken, id)) {
        setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
      }
    } catch {
      // Read receipt failure is non-fatal.
    }
  }, [accessToken]);

  const openConversation = useCallback((c: ApiConversation) => {
    setSelectedId(c.id);
    syncUrl(c.participantId);
    setMenuOpen(false);
    setError(null);
    if (c.unreadCount > 0) void markRead(c.id);
  }, [markRead]);

  const closeConversation = useCallback(() => {
    setSelectedId(null);
    syncUrl(null);
    setMenuOpen(false);
  }, []);

  const removeConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (selectedRef.current === id) closeConversation();
  }, [closeConversation]);

  // Adds a new message to the thread and moves its conversation to the top.
  const addMessage = useCallback((msg: ApiMessage, unread = false) => {
    if (selectedRef.current === msg.conversationId) {
      autoScrollRef.current = true;
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    }
    setConversations((prev) =>
      prev
        .map((c) => c.id !== msg.conversationId ? c : {
          ...c,
          lastMessage: msg,
          updatedAt: msg.createdAt,
          unreadCount: c.unreadCount + (unread ? 1 : 0),
        })
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    );
  }, []);

  // Conversations, names and online presence
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !accessToken) {
      setConversations([]);
      setMessages([]);
      setSelectedId(null);
      setUsers({});
      setOnline(new Set());
      setError(null);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      setLoadingList(true);
      setError(null);
      try {
        const data = await getConversations(accessToken, signal);
        setConversations(data);
        const ids = [...new Set(data.map((c) => lower(c.participantId)))];
        if (!ids.length) return;
        const [resolved, onlineIds] = await Promise.all([
          resolveUsersBatch(accessToken, ids, signal).catch(() => ({})),
          getOnlinePresence(accessToken, ids, signal).catch(() => [] as string[]),
        ]);
        if (signal.aborted) return;
        setUsers(resolved);
        setOnline(new Set(onlineIds.map(lower)));
      } catch (err) {
        if (!signal.aborted) setError(errorText(err, t("failedToLoadConversations")));
      } finally {
        if (!signal.aborted) setLoadingList(false);
      }
    })();

    return () => controller.abort();
  }, [accessToken, authLoading, isAuthenticated, t]);

  // Open a conversation from the URL
  useEffect(() => {
    if (!conversationParam && !targetUserId) {
      autoOpenedRef.current = null;
      return;
    }
    const key = `${conversationParam ?? ""}::${targetUserId ?? ""}`;
    if (autoOpenedRef.current === key) return;

    const match = conversations.find((c) =>
      c.id === conversationParam ||
      (targetUserId && [c.participantId, c.userAId, c.userBId].some((id) => id?.toLowerCase() === targetUserId)),
    );
    if (!match) return;
    autoOpenedRef.current = key;
    openConversation(match);
  }, [conversations, conversationParam, targetUserId, openConversation]);

  // Messages of the selected conversation
  useEffect(() => {
    setMessages([]);
    setCursor(null);
    setHasMore(false);
    if (!selectedId || !accessToken) return;

    const controller = new AbortController();
    const { signal } = controller;
    autoScrollRef.current = true;

    (async () => {
      setLoadingMessages(true);
      setError(null);
      try {
        const page = await getConversationMessages(accessToken, selectedId, { limit: 50, signal });
        if (signal.aborted) return;
        setMessages(page.messages);
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (err) {
        if (!signal.aborted) setError(errorText(err, t("failedToLoadMessages")));
      } finally {
        if (!signal.aborted) setLoadingMessages(false);
      }
    })();

    return () => controller.abort();
  }, [accessToken, selectedId, t]);

  // Real-time events
  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    const setPresence = (userId: string, isOnline: boolean) =>
      setOnline((prev) => {
        const next = new Set(prev);
        if (isOnline) next.add(lower(userId));
        else next.delete(lower(userId));
        return next;
      });

    const ws = connectChatSocket({
      token: accessToken,
      onEvent: (data) => {
        if (data.type === "message:new") {
          const msg = data.message;
          const current = selectedRef.current === msg.conversationId;
          const fromOther = lower(msg.senderId) !== userRef.current;
          addMessage(msg, fromOther && !current);
          if (current && fromOther) void markRead(msg.conversationId);
        }
        if (data.type === "conversation:read" && lower(data.userId) !== userRef.current) {
          const readAt = data.readAt ?? new Date().toISOString();
          setMessages((prev) =>
            prev.map((m) =>
              m.conversationId === data.conversationId && lower(m.senderId) === userRef.current && m.readAt === null
                ? { ...m, readAt }
                : m,
            ),
          );
        }
        if (data.type === "conversation:deleted") removeConversation(data.conversationId);
        if (data.type === "presence:snapshot") setOnline(new Set(data.onlineUserIds.map(lower)));
        if (data.type === "presence:online") setPresence(data.userId, true);
        if (data.type === "presence:offline") setPresence(data.userId, false);
        if (data.type === "error") setError(data.message);
      },
      onError: () => {
        // REST fallback remains available.
      },
    });
    wsRef.current = ws;

    return () => {
      ws.close();
      if (wsRef.current === ws) wsRef.current = null;
    };
  }, [accessToken, isAuthenticated, markRead, addMessage, removeConversation]);

  async function loadOlder() {
    if (!selectedId || !cursor || !accessToken) return;
    autoScrollRef.current = false;
    setLoadingMessages(true);
    setError(null);
    try {
      const page = await getConversationMessages(accessToken, selectedId, { limit: 50, cursor });
      setMessages((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...page.messages.filter((m) => !ids.has(m.id)), ...prev];
      });
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setError(errorText(err, t("failedToLoadOlderMessages")));
    } finally {
      setLoadingMessages(false);
    }
  }

  // WebSocket first, REST as fallback
  async function sendMessage() {
    const content = input.trim();
    if (!content || !selected || !accessToken || sending) return;
    if (content.length > MAX_LENGTH) return setError(t("messageTooLong"));
    setError(null);
    if (sendWsMessage(wsRef.current, selected.id, content)) return setInput("");

    setSending(true);
    try {
      addMessage(await sendMessageRest(accessToken, selected.id, content));
      setInput("");
    } catch (err) {
      setError(errorText(err, t("failedToSendMessage")));
    } finally {
      setSending(false);
    }
  }

  async function deleteConversation() {
    if (!selected || !accessToken || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteConversationApi(accessToken, selected.id);
      removeConversation(selected.id);
    } catch (err) {
      setError(errorText(err, t("failedToDeleteConversation")));
    } finally {
      setDeleting(false);
    }
  }

  if (authLoading || !isAuthenticated) {
    return (
      <div dir={rtl ? "rtl" : "ltr"} className={`${BOX} items-center justify-center text-sm text-gray-500`}>
        {authLoading ? t("loadingChat") : t("signInRequired")}
      </div>
    );
  }

  const query = lower(search.trim());
  const filtered = conversations.filter((c) =>
    [getName(c.participantId), users[lower(c.participantId)]?.username ?? "", c.participantId]
      .some((value) => lower(value).includes(query)),
  );
  const canSend = !!input.trim() && !sending;

  return (
    <div dir={rtl ? "rtl" : "ltr"} className={`${BOX} overflow-hidden text-gray-900`}>
      <aside className={`w-full shrink-0 flex-col ${rtl ? "border-l" : "border-r"} border-gray-200 md:flex md:w-80 ${selected ? "hidden" : "flex"}`}>
        <div className="p-5">
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
          <div className="relative mt-5">
            <Search className={`absolute top-3 h-4 w-4 text-gray-400 ${rtl ? "right-3" : "left-3"}`} />
            <Input placeholder={t("searchPlaceholder")} className={`${rtl ? "pr-9" : "pl-9"} ${FOCUS}`} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <Separator />
        <ScrollArea className="flex-1">
          <div className="p-3">
            {loadingList ? (
              <Hint>{t("loadingConversations")}</Hint>
            ) : !filtered.length ? (
              <Hint>{t("noConversations")}</Hint>
            ) : filtered.map((c) => (
              <div
                key={c.id}
                onClick={() => openConversation(c)}
                className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-gray-100 ${selected?.id === c.id ? "bg-gray-100" : ""}`}
              >
                <UserAvatar name={getName(c.participantId)} online={online.has(lower(c.participantId))} rtl={rtl} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{getName(c.participantId)}</p>
                  <p className="truncate text-sm text-gray-500">{c.lastMessage?.content ?? t("messagePreview")}</p>
                </div>
                {c.unreadCount > 0 && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0055FF]" />}
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      <section className={`min-h-0 min-w-0 flex-1 flex-col md:flex ${selected ? "flex" : "hidden"}`}>
        <header className="flex items-center justify-between border-b border-gray-200 p-4">
          <div className="flex items-center gap-2">
            {selected && (
              <Button variant="ghost" size="icon" className="md:hidden" onClick={closeConversation} aria-label={t("backToConversations")}>
                <ArrowLeft className={`h-5 w-5 ${rtl ? "rotate-180" : ""}`} />
              </Button>
            )}
            <div className="flex items-center gap-3">
              {selectedName && <UserAvatar name={selectedName} rtl={rtl} />}
              <div>
                <h2 className="font-semibold">{selectedName ?? t("selectConversation")}</h2>
                {!selected ? (
                  <p className="text-xs text-gray-500">{t("messagePreview")}</p>
                ) : online.has(lower(selected.participantId)) && (
                  <p className="text-xs text-emerald-600">{t("online")}</p>
                )}
              </div>
            </div>
          </div>
          {selected && (
            <div className="relative">
              <Button variant="ghost" size="icon" onClick={() => setMenuOpen((v) => !v)} aria-label={t("conversationOptions")}>
                <MoreVertical />
              </Button>
              {menuOpen && (
                <div className={`absolute ${rtl ? "left-0" : "right-0"} top-10 z-50 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg`}>
                  <button onClick={() => void deleteConversation()} disabled={deleting} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">
                    <Trash2 size={17} /> {deleting ? t("deleting") : t("delete")}
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        {error && <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}

        <ScrollArea className="min-h-0 flex-1 p-5">
          {selected ? (
            <div className="flex flex-col gap-3">
              {hasMore && (
                <Button variant="ghost" size="sm" className="self-center" onClick={() => void loadOlder()} disabled={loadingMessages}>
                  {loadingMessages ? t("loadingMessages") : t("loadOlderMessages")}
                </Button>
              )}
              {!messages.length && <Hint>{loadingMessages ? t("loadingMessages") : t("noMessages")}</Hint>}
              {messages.map((msg) => {
                const mine = lower(msg.senderId) === myId;
                return (
                  <div key={msg.id} className={`flex items-end gap-1.5 ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-lg px-4 py-2 ${mine ? "bg-[#0055FF] text-white" : "bg-gray-100"}`}>
                      <p className="break-words">{msg.content}</p>
                    </div>
                    {mine && <CheckCheck size={15} aria-label={msg.readAt ? t("seen") : t("sent")} className={`shrink-0 ${msg.readAt ? "text-orange-500" : "text-gray-400"}`} />}
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4">
              <MessagesSquare size={58} strokeWidth={1.5} className="text-black" />
              <Hint>{t("startChatting")}</Hint>
            </div>
          )}
        </ScrollArea>

        {selected && (
          <div className="flex items-center gap-2 p-4">
            <Input
              placeholder={t("writeMessage")}
              value={input}
              maxLength={MAX_LENGTH}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                void sendMessage();
              }}
              className={`${FOCUS} focus-visible:border-[#0055FF]`}
            />
            <Button
              size="icon"
              onClick={() => void sendMessage()}
              disabled={!canSend}
              aria-label={t("send")}
              className={canSend ? "bg-[#0055FF] text-white hover:bg-[#0044CC]" : "cursor-not-allowed bg-gray-300 text-gray-500"}
            >
              <span className={`text-lg ${rtl ? "rotate-180" : ""}`}>➤</span>
            </Button>
          </div>
        )}
        <Separator />
      </section>
    </div>
  );
}
