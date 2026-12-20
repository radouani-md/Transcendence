"use client";

import {
  Search,
  MoreVertical,
  MessagesSquare,
  Trash2,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/components-chat/avatar";

import { Button } from "@/components/components-chat/button";
import { Input } from "@/components/components-chat/input";
import { ScrollArea } from "@/components/components-chat/scroll-area";
import { Separator } from "@/components/components-chat/separator";
import { useAuth } from "@/context/AuthContext";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const CHAT_API_URL =
  process.env.NEXT_PUBLIC_CHAT_API_URL ?? "http://localhost:3006/api/chat";
const CHAT_WS_URL =
  process.env.NEXT_PUBLIC_CHAT_WS_URL ?? "ws://localhost:3006/ws/chat";
const MAX_MESSAGE_LENGTH = 4000;
const TYPING_IDLE_MS = 2000;

interface ApiMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  readAt: string | null;
}

interface ApiConversation {
  id: string;
  userAId: string;
  userBId: string;
  participantId: string;
  lastMessage: ApiMessage | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

interface MessagesPage {
  messages: ApiMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

interface UserSummary {
  id: string;
  username: string;
  fullName: string;
}

type ServerWsEvent =
  | { type: "connected"; userId: string }
  | { type: "message:new"; message: ApiMessage }
  | { type: "typing:start"; conversationId: string; userId: string }
  | { type: "typing:stop"; conversationId: string; userId: string }
  | {
      type: "conversation:read";
      conversationId: string;
      userId: string;
      readAt: string;
    }
  | { type: "conversation:deleted"; conversationId: string }
  | { type: "error"; code: string; message: string };

function getDisplayName(
  participantId: string,
  usersById: Record<string, UserSummary>,
): string {
  const summary = usersById[participantId.toLowerCase()];
  if (summary) {
    return summary.fullName || summary.username;
  }
  return `User ${participantId.slice(0, 8)}`;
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

const Chat = () => {
  const { user, accessToken, isAuthenticated, isLoading: authLoading } =
    useAuth();

  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [usersById, setUsersById] = useState<Record<string, UserSummary>>({});
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typingConversationIds, setTypingConversationIds] = useState<string[]>(
    [],
  );

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const currentUserIdRef = useRef<string | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef<string | null>(null);
  const shouldAutoScrollRef = useRef(true);

  useEffect(() => {
    selectedIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  useEffect(() => {
    currentUserIdRef.current = user?.id.toLowerCase() ?? null;
  }, [user?.id]);

  const selectedConversation = useMemo(
    () =>
      conversations.find((item) => item.id === selectedConversationId) ?? null,
    [conversations, selectedConversationId],
  );

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const markConversationRead = useCallback(
    async (conversationId: string) => {
      if (!accessToken) return;

      try {
        const response = await fetch(
          `${CHAT_API_URL}/conversations/${conversationId}/read`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        if (!response.ok) return;

        setConversations((prev) =>
          prev.map((conversation) =>
            conversation.id === conversationId
              ? { ...conversation, unreadCount: 0 }
              : conversation,
          ),
        );
      } catch {
        // Non-fatal read receipt update failure.
      }
    },
    [accessToken],
  );

  const emitTyping = useCallback(
    (type: "typing:start" | "typing:stop", conversationId: string) => {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type, conversationId }));
      }
    },
    [],
  );

  const stopTyping = useCallback(() => {
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (isTypingRef.current) {
      emitTyping("typing:stop", isTypingRef.current);
      isTypingRef.current = null;
    }
  }, [emitTyping]);

  // Fetch conversations and resolve participant display names from Auth Service.
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !accessToken) {
      setConversations([]);
      setMessages([]);
      setSelectedConversationId(null);
      setUsersById({});
      setError(null);
      return;
    }

    const controller = new AbortController();

    const loadConversations = async () => {
      setIsLoadingConversations(true);
      setError(null);

      try {
        const response = await fetch(`${CHAT_API_URL}/conversations`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(await readErrorMessage(response));
        }

        const data = (await response.json()) as ApiConversation[];
        setConversations(data);

        const participantIds = Array.from(
          new Set(data.map((conversation) => conversation.participantId)),
        );

        if (participantIds.length > 0) {
          try {
            const usersResponse = await fetch("/auth/users/batch", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({ userIds: participantIds }),
              signal: controller.signal,
            });

            if (usersResponse.ok) {
              const summaries = (await usersResponse.json()) as UserSummary[];
              const mapped: Record<string, UserSummary> = {};
              for (const summary of summaries) {
                mapped[summary.id.toLowerCase()] = summary;
              }
              setUsersById(mapped);
            }
          } catch {
            // Fall back to participant UUID prefix if Auth Service lookup fails.
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Failed to load conversations",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingConversations(false);
        }
      }
    };

    void loadConversations();

    return () => {
      controller.abort();
    };
  }, [accessToken, authLoading, isAuthenticated]);

  // Fetch messages for the selected conversation.
  useEffect(() => {
    if (!selectedConversationId || !accessToken) {
      setMessages([]);
      setNextCursor(null);
      setHasMoreMessages(false);
      return;
    }

    const controller = new AbortController();
    shouldAutoScrollRef.current = true;

    const loadMessages = async () => {
      setIsLoadingMessages(true);
      setError(null);

      try {
        const response = await fetch(
          `${CHAT_API_URL}/conversations/${selectedConversationId}/messages?limit=50`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(await readErrorMessage(response));
        }

        const page = (await response.json()) as MessagesPage;
        setMessages(page.messages);
        setNextCursor(page.nextCursor);
        setHasMoreMessages(page.hasMore);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error ? err.message : "Failed to load messages",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadMessages();

    return () => {
      controller.abort();
    };
  }, [accessToken, selectedConversationId]);

  // Connect WebSocket for real-time messages, typing indicators, and updates.
  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return;
    }

    const wsUrl = `${CHAT_WS_URL}?token=${encodeURIComponent(accessToken)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      let data: ServerWsEvent;
      try {
        data = JSON.parse(String(event.data)) as ServerWsEvent;
      } catch {
        return;
      }

      if (data.type === "message:new") {
        const incoming = data.message;
        const myId = currentUserIdRef.current;
        const isCurrent = selectedIdRef.current === incoming.conversationId;
        const fromOther = myId !== null && incoming.senderId.toLowerCase() !== myId;

        if (isCurrent) {
          shouldAutoScrollRef.current = true;
          setMessages((prev) =>
            prev.some((msg) => msg.id === incoming.id)
              ? prev
              : [...prev, incoming],
          );
          if (fromOther) {
            void markConversationRead(incoming.conversationId);
          }
        }

        setConversations((prev) => {
          const exists = prev.some(
            (conversation) => conversation.id === incoming.conversationId,
          );
          if (!exists) {
            return prev;
          }

          const updated = prev.map((conversation) => {
            if (conversation.id !== incoming.conversationId) {
              return conversation;
            }
            return {
              ...conversation,
              lastMessage: incoming,
              updatedAt: incoming.createdAt,
              unreadCount:
                fromOther && !isCurrent
                  ? conversation.unreadCount + 1
                  : conversation.unreadCount,
            };
          });

          return updated.sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt),
          );
        });

        setTypingConversationIds((prev) =>
          prev.filter((id) => id !== incoming.conversationId),
        );
        return;
      }

      if (data.type === "typing:start") {
        setTypingConversationIds((prev) =>
          prev.includes(data.conversationId)
            ? prev
            : [...prev, data.conversationId],
        );
        return;
      }

      if (data.type === "typing:stop") {
        setTypingConversationIds((prev) =>
          prev.filter((id) => id !== data.conversationId),
        );
        return;
      }

      if (data.type === "conversation:read") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.conversationId === data.conversationId &&
            msg.senderId.toLowerCase() === currentUserIdRef.current &&
            msg.readAt === null
              ? { ...msg, readAt: data.readAt }
              : msg,
          ),
        );
        return;
      }

      if (data.type === "conversation:deleted") {
        setConversations((prev) =>
          prev.filter((item) => item.id !== data.conversationId),
        );
        setTypingConversationIds((prev) =>
          prev.filter((id) => id !== data.conversationId),
        );
        if (selectedIdRef.current === data.conversationId) {
          setSelectedConversationId(null);
          setMessages([]);
          setIsMenuOpen(false);
        }
        return;
      }

      if (data.type === "error") {
        setError(data.message);
      }
    };

    ws.onerror = () => {
      // REST fallback remains available for sending messages.
    };

    return () => {
      stopTyping();
      ws.close();
      if (wsRef.current === ws) {
        wsRef.current = null;
      }
    };
  }, [accessToken, isAuthenticated, markConversationRead, stopTyping]);

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return conversations;

    return conversations.filter((conversation) => {
      const displayName = getDisplayName(
        conversation.participantId,
        usersById,
      ).toLowerCase();
      const summary = usersById[conversation.participantId.toLowerCase()];
      const username = summary?.username.toLowerCase() ?? "";
      return (
        displayName.includes(query) ||
        username.includes(query) ||
        conversation.participantId.toLowerCase().includes(query)
      );
    });
  }, [conversations, searchQuery, usersById]);

  const handleSelectConversation = (conversation: ApiConversation) => {
    if (selectedConversationId && selectedConversationId !== conversation.id) {
      stopTyping();
    }
    setSelectedConversationId(conversation.id);
    setIsMenuOpen(false);
    setError(null);
    if (conversation.unreadCount > 0) {
      void markConversationRead(conversation.id);
    }
  };

  const handleInputChange = (value: string) => {
    setMessageInput(value);

    if (!selectedConversationId) return;

    if (!value.trim()) {
      stopTyping();
      return;
    }

    if (isTypingRef.current !== selectedConversationId) {
      stopTyping();
      emitTyping("typing:start", selectedConversationId);
      isTypingRef.current = selectedConversationId;
    }

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = setTimeout(() => {
      stopTyping();
    }, TYPING_IDLE_MS);
  };

  const handleLoadOlderMessages = async () => {
    if (!selectedConversationId || !nextCursor || !accessToken) return;

    shouldAutoScrollRef.current = false;
    setIsLoadingMessages(true);
    setError(null);

    try {
      const response = await fetch(
        `${CHAT_API_URL}/conversations/${selectedConversationId}/messages?limit=50&cursor=${encodeURIComponent(nextCursor)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const page = (await response.json()) as MessagesPage;
      setMessages((prev) => {
        const existingIds = new Set(prev.map((msg) => msg.id));
        const older = page.messages.filter((msg) => !existingIds.has(msg.id));
        return [...older, ...prev];
      });
      setNextCursor(page.nextCursor);
      setHasMoreMessages(page.hasMore);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load older messages",
      );
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    const trimmed = messageInput.trim();
    if (!trimmed || !selectedConversation || !accessToken || isSending) return;

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`);
      return;
    }

    setError(null);
    stopTyping();
    const conversationId = selectedConversation.id;

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "message:send",
          conversationId,
          content: trimmed,
        }),
      );
      setMessageInput("");
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch(
        `${CHAT_API_URL}/conversations/${conversationId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ content: trimmed }),
        },
      );

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const saved = (await response.json()) as ApiMessage;
      shouldAutoScrollRef.current = true;
      setMessages((prev) =>
        prev.some((msg) => msg.id === saved.id) ? prev : [...prev, saved],
      );
      setConversations((prev) =>
        prev
          .map((conversation) =>
            conversation.id === conversationId
              ? {
                  ...conversation,
                  lastMessage: saved,
                  updatedAt: saved.createdAt,
                }
              : conversation,
          )
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
      setMessageInput("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteConversation = async () => {
    if (!selectedConversation || !accessToken || isDeleting) return;

    const conversationId = selectedConversation.id;
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(
        `${CHAT_API_URL}/conversations/${conversationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      stopTyping();
      setConversations((prev) =>
        prev.filter((conversation) => conversation.id !== conversationId),
      );
      setMessages([]);
      setSelectedConversationId(null);
      setIsMenuOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete conversation",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedDisplayName = selectedConversation
    ? getDisplayName(selectedConversation.participantId, usersById)
    : null;
  const isOtherTyping = selectedConversation
    ? typingConversationIds.includes(selectedConversation.id)
    : false;

  if (authLoading) {
    return (
      <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full items-center justify-center rounded-xl border border-gray-200 bg-white text-sm text-gray-500 lg:h-[calc(100dvh-80px)]">
        Loading chat...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full items-center justify-center rounded-xl border border-gray-200 bg-white text-sm text-gray-500 lg:h-[calc(100dvh-80px)]">
        Please sign in to access your messages.
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 lg:h-[calc(100dvh-80px)]">
      {/* Conversations sidebar */}
      <aside
        className={`flex w-full shrink-0 flex-col border-r border-gray-200 md:w-80 ${
          selectedConversation ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="p-5">
          <h1 className="text-2xl font-bold">Messages</h1>

          <p className="mt-1 text-sm text-gray-500">
            Connect with your community
          </p>

          <div className="relative mt-5">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />

            <Input
              placeholder="Search conversations..."
              className="pl-9 focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
        </div>

        <Separator />

        <ScrollArea className="flex-1">
          <div className="p-3">
            {isLoadingConversations ? (
              <p className="p-3 text-center text-sm text-gray-500">
                Loading conversations...
              </p>
            ) : filteredConversations.length === 0 ? (
              <p className="p-3 text-center text-sm text-gray-500">
                No conversations yet
              </p>
            ) : (
              filteredConversations.map((conversation) => {
                const displayName = getDisplayName(
                  conversation.participantId,
                  usersById,
                );
                return (
                  <div
                    key={conversation.id}
                    onClick={() => handleSelectConversation(conversation)}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-gray-100 ${
                      selectedConversation?.id === conversation.id
                        ? "bg-gray-100"
                        : ""
                    }`}
                  >
                    <Avatar>
                      <AvatarFallback>
                        {displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{displayName}</p>

                      <p className="truncate text-sm text-gray-500">
                        {conversation.lastMessage?.content ?? "No messages yet"}
                      </p>
                    </div>

                    {conversation.unreadCount > 0 && (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0055FF]" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </aside>

      {/* Chat area */}
      <section
        className={`min-h-0 min-w-0 flex-1 flex-col ${
          selectedConversation ? "flex" : "hidden md:flex"
        }`}
      >
        {/* Chat header */}
        <header className="flex items-center justify-between border-b border-gray-200 p-4">
          <div className="flex items-center gap-3">
            {selectedConversation && selectedDisplayName && (
              <Avatar>
                <AvatarFallback>
                  {selectedDisplayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}

            <div>
              <h2 className="font-semibold">
                {selectedDisplayName ?? "Select a conversation"}
              </h2>

              <p className="text-xs text-gray-500">
                {selectedConversation
                  ? isOtherTyping
                    ? "Typing..."
                    : ""
                  : "your message will appear here"}
              </p>
            </div>
          </div>

          {/* More options menu */}
          {selectedConversation && (
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                <MoreVertical />
              </Button>

              {isMenuOpen && (
                <div className="absolute right-0 top-10 z-50 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                  <button
                    onClick={() => void handleDeleteConversation()}
                    disabled={isDeleting}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    {isDeleting ? "Deleting..." : "Delete"}
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        {error && (
          <div
            role="alert"
            className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="min-h-0 flex-1 p-5">
          {selectedConversation ? (
            <div className="flex flex-col gap-3">
              {hasMoreMessages && (
                <div className="flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleLoadOlderMessages()}
                    disabled={isLoadingMessages}
                  >
                    {isLoadingMessages ? "Loading..." : "Load older messages"}
                  </Button>
                </div>
              )}

              {isLoadingMessages && messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  Loading messages...
                </p>
              ) : messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine =
                    user !== null &&
                    msg.senderId.toLowerCase() === user.id.toLowerCase();
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${
                        isMine ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg px-4 py-2 ${
                          isMine
                            ? "bg-[#0055FF] text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <p className="break-words">{msg.content}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>
          ) : (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4">
              <MessagesSquare
                size={58}
                strokeWidth={1.5}
                className="text-black"
              />

              <p className="text-center text-sm text-gray-500">
                Select a conversation to start chatting
              </p>
            </div>
          )}
        </ScrollArea>

        {/* Message input */}
        {selectedConversation && (
          <div className="flex items-center gap-2 p-4">
            <Input
              placeholder="write a message..."
              value={messageInput}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => handleInputChange(event.target.value)}
              onBlur={stopTyping}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void handleSendMessage();
                }
              }}
              className="focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0 focus-visible:border-[#0055FF]"
            />

            <Button
              size="icon"
              onClick={() => void handleSendMessage()}
              disabled={!messageInput.trim() || isSending}
              className={`${
                messageInput.trim() && !isSending
                  ? "bg-[#0055FF] hover:bg-[#0044CC] text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <span className="text-lg">➤</span>
            </Button>
          </div>
        )}

        <Separator />
      </section>
    </div>
  );
};

export default Chat;
