
"use client";

import {
  Search,
  MoreVertical,
  MessagesSquare,
  CheckCheck,
  Trash2,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/components-chat/avatar";

import { Button } from "@/components/components-chat/button";
import { Input } from "@/components/components-chat/input";
import { ScrollArea } from "@/components/components-chat/scroll-area";
import { Separator } from "@/components/components-chat/separator";
import { useEffect, useRef, useState } from "react";


type User = {
  id: number;
  name: string;
  lastMessage: string;
  avatar?: string;
};

type Message = {
  id: number;
  conversationId: number;
  sender: "me" | "user";
  text: string;
};

const Chat = () => {
  const [selectedConversation, setSelectedConversation] =
    useState<User | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [readConversations, setReadConversations] = useState<number[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [users, setUsers] = useState<User[]>([
    { id: 1, name: "Ahmed", lastMessage: "Hey, how are you?" },
    { id: 2, name: "Sara", lastMessage: "Hello!" },
    { id: 3, name: "Youssef", lastMessage: "See you later" },
    { id: 4, name: "Omar", lastMessage: "What's up?" },
  ]);

  useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (!message.trim() || !selectedConversation) return;

    const newMessage: Message = {
      id: Date.now(),
      conversationId: selectedConversation.id,
      sender: "me",
      text: message.trim(),
    };

    setMessages((prevMessages) => [...prevMessages, newMessage]);

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === selectedConversation.id
          ? { ...user, lastMessage: message.trim() }
          : user
      )
    );

    setReadConversations((prev) =>
      prev.includes(selectedConversation.id)
        ? prev
        : [...prev, selectedConversation.id]
    );

    setMessage("");
  };

  const handleMarkAsRead = () => {
    if (!selectedConversation) return;

    setReadConversations((prev) =>
      prev.includes(selectedConversation.id)
        ? prev
        : [...prev, selectedConversation.id]
    );

    setIsMenuOpen(false);
  };

  const handleDeleteConversation = () => {
    if (!selectedConversation) return;

    const conversationId = selectedConversation.id;

    setUsers((prev) =>
      prev.filter((user) => user.id !== conversationId)
    );

    setMessages((prev) =>
      prev.filter((msg) => msg.conversationId !== conversationId)
    );

    setReadConversations((prev) =>
      prev.filter((id) => id !== conversationId)
    );

    setSelectedConversation(null);
    setIsMenuOpen(false);
  };

  return (
    <div className="flex h-[calc(100dvh-188px)] min-h-0 w-full overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-900 lg:h-[calc(100dvh-80px)]">

      {/* Conversations sidebar */}
      <aside className={`flex w-full shrink-0 flex-col border-r border-gray-200 md:w-80 ${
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
            {filteredUsers.map((user) => (
              <div
                key={user.id}
                onClick={() => {
                  setSelectedConversation(user);
                  setReadConversations((prev) =>
                    prev.includes(user.id) ? prev : [...prev, user.id]
                  );
                  setIsMenuOpen(false);
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-gray-100 ${
                  selectedConversation?.id === user.id
                    ? "bg-gray-100"
                    : ""
                }`}
              >
                <Avatar>
                  <AvatarImage
                    src={
                      user.avatar ||
                      `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`
                    }
                    alt={user.name}
                  />

                  <AvatarFallback>
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{user.name}</p>

                  <p className="truncate text-sm text-gray-500">
                    {user.lastMessage}
                  </p>
                </div>

                {!readConversations.includes(user.id) && (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0055FF]" />
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* Chat area */}
      <section
      className={`min-h-0 min-w-0 flex-1 flex-col ${selectedConversation ? "flex" : "hidden md:flex"}`}>

        {/* Chat header */}
        <header className="flex items-center justify-between border-b border-gray-200 p-4">

          <div className="flex items-center gap-3">
            {selectedConversation && (
              <Avatar>
                <AvatarImage
                  src={
                    selectedConversation.avatar ||
                    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(selectedConversation.name)}`
                  }
                  alt={selectedConversation.name}
                />

                <AvatarFallback>
                  {selectedConversation.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            )}

            <div>
              <h2 className="font-semibold">
                {selectedConversation
                  ? selectedConversation.name
                  : "Select a conversation"}
              </h2>

              <p className="text-xs text-gray-500">
                {selectedConversation
                  ? "Online"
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
                    onClick={handleDeleteConversation}
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                    Delete
                  </button>

                </div>
              )}
            </div>
          )}
        </header>

        {/* Messages */}
        <ScrollArea className="min-h-0 flex-1 p-5">

          {selectedConversation ? (
            <div className="flex flex-col gap-3">
              {messages
                .filter(
                  (msg) =>
                    msg.conversationId === selectedConversation.id
                )
                .map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.sender === "me"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                  <div ref={bottomRef} />
                    <div
                      className={`max-w-[70%] rounded-lg px-4 py-2 ${
                        msg.sender === "me"
                          ? "bg-[#0055FF] text-white"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      <p className="break-words">{msg.text}</p>
                    </div>
                  </div>
                ))}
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
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSendMessage();
                }
              }}
              className="focus-visible:ring-2 focus-visible:ring-[#0055FF] focus-visible:ring-offset-0 focus-visible:border-[#0055FF]"
            />

            <Button
              size="icon"
              onClick={handleSendMessage}
              disabled={!message.trim()}
              className={`${
                message.trim()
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
