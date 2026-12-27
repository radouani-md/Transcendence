"use client";

import {
  Search, MoreVertical, MessagesSquare, Trash2, ArrowLeft, CheckCheck,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { Avatar, AvatarFallback } from "@/components/components-chat/avatar";
import { Button } from "@/components/components-chat/button";
import { Input } from "@/components/components-chat/input";
import { ScrollArea } from "@/components/components-chat/scroll-area";
import { Separator } from "@/components/components-chat/separator";
import { useAuth } from "@/context/AuthContext";
import {
  deleteConversationApi,
  getConversationMessages,
  getConversations,
  getOnlinePresence,
  markConversationAsRead,
  resolveUsersBatch,
  sendMessageRest,
} from "@/lib/api/chat";
import { connectChatSocket, sendWsMessage } from "@/lib/api/chat-ws";
import type {
  ApiConversation,
  ApiMessage,
  UserSummary,
} from "@/types/chat";

const MAX_MESSAGE_LENGTH = 4000;

function getDisplayName(
  id: string,
  users: Record<string, UserSummary>,
) {
  const user = users[id.toLowerCase()];
  return user ? user.fullName || user.username : `User ${id.slice(0, 8)}`;
}

function syncUserIdInUrl(userId: string | null) {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  url.searchParams.delete("conversationId");
  url.searchParams.delete("participantId");

  if (userId) {
    url.searchParams.set("userId", userId);
  } else {
    url.searchParams.delete("userId");
  }

  window.history.replaceState(window.history.state, "", url.toString());
}

export default function Chat() {
  const { user, accessToken, isAuthenticated, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();

  const conversationParam = searchParams.get("conversationId");
  const targetUserId = searchParams.get("userId") ?? searchParams.get("participantId");

  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [users, setUsers] = useState<Record<string, UserSummary>>({});
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(() => new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [search, setSearch] = useState("");
  const [input, setInput] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<string | null>(null);
  const userRef = useRef<string | null>(null);
  const autoScrollRef = useRef(true);
  const autoOpenedRef = useRef<string | null>(null);

  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const displayName = selected ? getDisplayName(selected.participantId, users) : null;
  const isSelectedOnline = selected
    ? onlineUserIds.has(selected.participantId.toLowerCase())
    : false;

  useEffect(() => {
    selectedRef.current = selectedId;
    userRef.current = user?.id.toLowerCase() ?? null;
  }, [selectedId, user?.id]);

  useEffect(() => {
    if (autoScrollRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const markRead = useCallback(async (id: string) => {
    if (!accessToken) return;

    try {
      if (await markConversationAsRead(accessToken, id)) {
        setConversations((prev) =>
          prev.map((c) => c.id === id ? { ...c, unreadCount: 0 } : c),
        );
      }
    } catch {
      // Read receipt failure is non-fatal.
    }
  }, [accessToken]);

  // Load conversations, participant names, and initial online presence.
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !accessToken) {
      setConversations([]);
      setMessages([]);
      setSelectedId(null);
      setUsers({});
      setOnlineUserIds(new Set());
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoadingConversations(true);
      setError(null);

      try {
        const data = await getConversations(accessToken!, controller.signal);
        setConversations(data);

        const ids = [...new Set(data.map((c) => c.participantId.toLowerCase()))];

        if (ids.length) {
          const [resolvedUsers, onlineIds] = await Promise.all([
            resolveUsersBatch(accessToken!, ids, controller.signal).catch(() => ({})),
            getOnlinePresence(accessToken!, ids, controller.signal).catch(() => []),
          ]);

          if (!controller.signal.aborted) {
            setUsers(resolvedUsers);
            setOnlineUserIds(new Set(onlineIds.map((id) => id.toLowerCase())));
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to load conversations");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingConversations(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [accessToken, authLoading, isAuthenticated]);

  // Open a conversation from URL parameters.
  useEffect(() => {
    if (!conversations.length) return;

    const key = `${conversationParam ?? ""}::${targetUserId?.toLowerCase() ?? ""}`;

    if (!conversationParam && !targetUserId) {
      autoOpenedRef.current = null;
      return;
    }

    if (autoOpenedRef.current === key) return;

    const target = targetUserId?.toLowerCase();

    const match = conversations.find((c) =>
      (conversationParam && c.id === conversationParam) ||
      (target && [
        c.participantId,
        c.userAId,
        c.userBId,
      ].some((id) => id?.toLowerCase() === target)),
    );

    if (match) {
      autoOpenedRef.current = key;
      setSelectedId(match.id);
      syncUserIdInUrl(match.participantId);
      setMenuOpen(false);
      setError(null);
      if (match.unreadCount > 0) void markRead(match.id);
    }
  }, [conversations, conversationParam, targetUserId, markRead]);

  // Load selected conversation messages.
  useEffect(() => {
    if (!selectedId || !accessToken) {
      setMessages([]);
      setNextCursor(null);
      setHasMore(false);
      return;
    }

    const controller = new AbortController();
    autoScrollRef.current = true;

    async function load() {
      setLoadingMessages(true);
      setError(null);

      try {
        const page = await getConversationMessages(
          accessToken!,
          selectedId!,
          { limit: 50, signal: controller.signal },
        );

        setMessages(page.messages);
        setNextCursor(page.nextCursor);
        setHasMore(page.hasMore);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Failed to load messages");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingMessages(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [accessToken, selectedId]);

  // WebSocket connection and real-time events.
  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    const ws = connectChatSocket({
      token: accessToken,
      onEvent: (data) => {
        if (data.type === "message:new") {
          const msg = data.message;
          const current = selectedRef.current === msg.conversationId;
          const fromOther = msg.senderId.toLowerCase() !== userRef.current;

          if (current) {
            autoScrollRef.current = true;
            setMessages((prev) =>
              prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
            );

            if (fromOther) void markRead(msg.conversationId);
          }

          setConversations((prev) => {
            if (!prev.some((c) => c.id === msg.conversationId)) return prev;

            return prev
              .map((c) => c.id !== msg.conversationId ? c : {
                ...c,
                lastMessage: msg,
                updatedAt: msg.createdAt,
                unreadCount: fromOther && !current ? c.unreadCount + 1 : c.unreadCount,
              })
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          });
        }

        if (data.type === "conversation:read") {
          if (data.userId.toLowerCase() === userRef.current) return;

          const readAt = data.readAt ?? new Date().toISOString();

          setMessages((prev) =>
            prev.map((m) =>
              m.conversationId === data.conversationId &&
              m.senderId.toLowerCase() === userRef.current &&
              m.readAt === null
                ? { ...m, readAt }
                : m,
            ),
          );
        }

        if (data.type === "conversation:deleted") {
          setConversations((prev) =>
            prev.filter((c) => c.id !== data.conversationId),
          );

          if (selectedRef.current === data.conversationId) {
            setSelectedId(null);
            syncUserIdInUrl(null);
            setMessages([]);
            setMenuOpen(false);
          }
        }

        if (data.type === "presence:snapshot") {
          setOnlineUserIds(new Set(data.onlineUserIds.map((id) => id.toLowerCase())));
        }

        if (data.type === "presence:online") {
          const id = data.userId.toLowerCase();
          setOnlineUserIds((prev) => {
            if (prev.has(id)) return prev;
            const next = new Set(prev);
            next.add(id);
            return next;
          });
        }

        if (data.type === "presence:offline") {
          const id = data.userId.toLowerCase();
          setOnlineUserIds((prev) => {
            if (!prev.has(id)) return prev;
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
        }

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
  }, [accessToken, isAuthenticated, markRead]);

  // Search conversations.
  const filtered = conversations.filter((c) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;

    const name = getDisplayName(c.participantId, users).toLowerCase();
    const username = users[c.participantId.toLowerCase()]?.username.toLowerCase() ?? "";

    return name.includes(query) ||
      username.includes(query) ||
      c.participantId.toLowerCase().includes(query);
  });

  function selectConversation(c: ApiConversation) {
    setSelectedId(c.id);
    syncUserIdInUrl(c.participantId);
    setMenuOpen(false);
    setError(null);
    if (c.unreadCount > 0) void markRead(c.id);
  }

  function goBack() {
    setSelectedId(null);
    syncUserIdInUrl(null);
    setMenuOpen(false);
  }

  // Load older messages.
  async function loadOlderMessages() {
    if (!selectedId || !nextCursor || !accessToken) return;

    autoScrollRef.current = false;
    setLoadingMessages(true);
    setError(null);

    try {
      const page = await getConversationMessages(accessToken, selectedId, {
        limit: 50,
        cursor: nextCursor,
      });

      setMessages((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...page.messages.filter((m) => !ids.has(m.id)), ...prev];
      });

      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load older messages");
    } finally {
      setLoadingMessages(false);
    }
  }

  // Send using WebSocket, or REST if unavailable.
  async function sendMessage() {
    const content = input.trim();

    if (!content || !selected || !accessToken || sending) return;

    if (content.length > MAX_MESSAGE_LENGTH) {
      setError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
      return;
    }

    setError(null);

    if (sendWsMessage(wsRef.current, selected.id, content)) {
      setInput("");
      return;
    }

    setSending(true);

    try {
      const saved = await sendMessageRest(accessToken, selected.id, content);

      autoScrollRef.current = true;
      setMessages((prev) =>
        prev.some((m) => m.id === saved.id) ? prev : [...prev, saved],
      );

      setConversations((prev) =>
        prev
          .map((c) => c.id === selected.id ? {
            ...c,
            lastMessage: saved,
            updatedAt: saved.createdAt,
          } : c)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );

      setInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setSending(false);
    }
  }

  // Delete conversation.
  async function deleteConversation() {
    if (!selected || !accessToken || deleting) return;

    setDeleting(true);
    setError(null);

    try {
      await deleteConversationApi(accessToken, selected.id);
      setConversations((prev) => prev.filter((c) => c.id !== selected.id));
      setMessages([]);
      setSelectedId(null);
      syncUserIdInUrl(null);
      setMenuOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete conversation");
    } finally {
      setDeleting(false);
    }
  }

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full items-center justify-center rounded-xl border border-gray-200 bg-white text-sm text-gray-500 lg:h-[calc(100dvh-80px)]">
        {authLoading ? "Loading chat..." : "Please sign in to access your messages."}
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 lg:h-[calc(100dvh-80px)]">

      {/* Conversations */}
      <aside className={`flex w-full shrink-0 flex-col border-r border-gray-200 md:w-80 ${selected ? "hidden md:flex" : "flex"}`}>
        <div className="p-5">
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">Connect with your community</p>

          <div className="relative mt-5">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search conversations..."
              className="pl-9 focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <Separator />

        <ScrollArea className="flex-1">
          <div className="p-3">
            {loadingConversations ? (
              <p className="p-3 text-center text-sm text-gray-500">Loading conversations...</p>
            ) : filtered.length === 0 ? (
              <p className="p-3 text-center text-sm text-gray-500">No conversations yet</p>
            ) : filtered.map((c) => {
              const name = getDisplayName(c.participantId, users);
              const isOnline = onlineUserIds.has(c.participantId.toLowerCase());

              return (
                <div
                  key={c.id}
                  onClick={() => selectConversation(c)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-gray-100 ${selected?.id === c.id ? "bg-gray-100" : ""}`}
                >
                  <div className="relative shrink-0">
                    <Avatar>
                      <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    {isOnline && (
                      <span
                        title="Online"
                        className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{name}</p>
                    <p className="truncate text-sm text-gray-500">
                      {c.lastMessage?.content ?? "No messages yet"}
                    </p>
                  </div>

                  {c.unreadCount > 0 && (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0055FF]" />
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </aside>

      {/* Chat */}
      <section className={`min-h-0 min-w-0 flex-1 flex-col ${selected ? "flex" : "hidden md:flex"}`}>

        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-200 p-4">
          <div className="flex items-center gap-2">
            {selected && (
              <Button variant="ghost" size="icon" className="md:hidden" onClick={goBack} aria-label="Back to conversations">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}

            <div className="flex items-center gap-3">
              {displayName && (
                <Avatar>
                  <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
              )}

              <div>
                <h2 className="font-semibold">{displayName ?? "Select a conversation"}</h2>
                {selected ? (
                  isSelectedOnline && (
                    <p className="text-xs text-emerald-600">Online</p>
                  )
                ) : (
                  <p className="text-xs text-gray-500">your message will appear here</p>
                )}
              </div>
            </div>
          </div>

          {selected && (
            <div className="relative">
              <Button variant="ghost" size="icon" onClick={() => setMenuOpen((v) => !v)}>
                <MoreVertical />
              </Button>

              {menuOpen && (
                <div className="absolute right-0 top-10 z-50 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                  <button
                    onClick={() => void deleteConversation()}
                    disabled={deleting}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        {error && (
          <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="min-h-0 flex-1 p-5">
          {selected ? (
            <div className="flex flex-col gap-3">
              {hasMore && (
                <div className="flex justify-center">
                  <Button variant="ghost" size="sm" onClick={() => void loadOlderMessages()} disabled={loadingMessages}>
                    {loadingMessages ? "Loading..." : "Load older messages"}
                  </Button>
                </div>
              )}

              {loadingMessages && !messages.length ? (
                <p className="py-8 text-center text-sm text-gray-500">Loading messages...</p>
              ) : !messages.length ? (
                <p className="py-8 text-center text-sm text-gray-500">No messages yet. Say hello!</p>
              ) : messages.map((msg) => {
                const mine = user !== null && msg.senderId.toLowerCase() === user.id.toLowerCase();

                return (
                  <div key={msg.id} className={`flex items-end gap-1.5 ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-lg px-4 py-2 ${mine ? "bg-[#0055FF] text-white" : "bg-gray-100 text-gray-900"}`}>
                      <p className="break-words">{msg.content}</p>
                    </div>

                    {mine && (
                      <CheckCheck
                        size={15}
                        aria-label={msg.readAt ? "Seen" : "Sent"}
                        className={`shrink-0 ${msg.readAt ? "text-orange-500" : "text-gray-400"}`}
                      />
                    )}
                  </div>
                );
              })}

              <div ref={bottomRef} />
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4">
              <MessagesSquare size={58} strokeWidth={1.5} className="text-black" />
              <p className="text-center text-sm text-gray-500">Select a conversation to start chatting</p>
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        {selected && (
          <div className="flex items-center gap-2 p-4">
            <Input
              placeholder="write a message..."
              value={input}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              className="focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0 focus-visible:border-[#0055FF]"
            />

            <Button
              size="icon"
              onClick={() => void sendMessage()}
              disabled={!input.trim() || sending}
              className={input.trim() && !sending
                ? "bg-[#0055FF] text-white hover:bg-[#0044CC]"
                : "cursor-not-allowed bg-gray-300 text-gray-500"}
            >
              <span className="text-lg">➤</span>
            </Button>
          </div>
        )}

        <Separator />
      </section>
    </div>
  );
}