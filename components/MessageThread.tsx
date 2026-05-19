"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { AvatarHead } from "@/components/AvatarHead";
import { defaultAvatar } from "@/components/Avatar";

type Message = {
  id: string;
  body: string;
  createdAt: string;
  sender: { id: string; username: string; avatarData: unknown };
};

type OtherUser = {
  id: string;
  username: string;
  avatarData: unknown;
};

export function MessageThread({
  conversationId,
  currentUserId,
  other,
  initialMessages,
}: {
  conversationId: string;
  currentUserId: string;
  other: OtherUser;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const latestMessageId = useRef<string | null>(
    initialMessages[initialMessages.length - 1]?.id ?? null
  );

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior });
  };

  const poll = useCallback(async () => {
    if (document.hidden) return;
    try {
      const res = await fetch(`/api/messages/${conversationId}`);
      if (!res.ok) return;
      const data: Message[] = await res.json();
      const latest = data[data.length - 1]?.id ?? null;
      if (latest !== latestMessageId.current) {
        latestMessageId.current = latest;
        setMessages(data);
      }
    } catch {}
  }, [conversationId]);

  useEffect(() => {
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [poll]);

  useEffect(() => {
    scrollToBottom("instant");
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!body.trim() || sending) return;
    setSending(true);
    const res = await fetch(`/api/messages/${conversationId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.ok) {
      const message: Message = await res.json();
      setMessages(prev => [...prev, message]);
      latestMessageId.current = message.id;
      setBody("");
      inputRef.current?.focus();
    }
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
      " " + date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 min-h-0">
        {messages.length === 0 && (
          <div className="text-center text-[12px] text-[#6a6780] mt-8">
            No messages yet. Say hello!
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.sender.id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
            >
              {!isMe && (
                <Link
                  href={`/users/${msg.sender.username}`}
                  className="w-7 h-7 rounded-lg overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] flex items-end justify-center flex-shrink-0 hover:opacity-80 transition-opacity"
                >
                  <AvatarHead
                    data={{ ...defaultAvatar, ...(msg.sender.avatarData as object ?? {}) }}
                    size={26}
                  />
                </Link>
              )}
              <div className={`flex flex-col gap-1 max-w-[70%] ${isMe ? "items-end" : "items-start"}`}>
                {!isMe && (
                  <Link
                    href={`/users/${msg.sender.username}`}
                    className="text-[10px] font-medium text-[#9490b0] hover:text-[#e8e6f0] transition-colors"
                  >
                    {msg.sender.username}
                  </Link>
                )}
                <div
                  className={`px-3 py-2 rounded-2xl text-[12px] leading-relaxed break-words ${
                    isMe
                      ? "bg-[#f97316] text-white rounded-br-sm"
                      : "bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] rounded-bl-sm"
                  }`}
                >
                  {msg.body}
                </div>
                <div className="text-[9px] text-[#6a6780]">{formatTime(msg.createdAt)}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Disclosure */}
      <div className="px-4 py-1 text-center">
        <span className="text-[9px] text-[#6a6780]">
          Messages are not end-to-end encrypted and may be reviewed by moderators.
        </span>
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-[#2d2b3e]">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={body}
            onChange={e => setBody(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${other.username}...`}
            rows={1}
            maxLength={2000}
            className="flex-1 bg-[#1e1c2a] border border-[#2d2b3e] rounded-xl px-3 py-2 text-[12px] text-[#e8e6f0] outline-none resize-none focus:border-[#f9731655] transition-colors"
            style={{ minHeight: "38px", maxHeight: "120px" }}
            onInput={e => {
              const el = e.currentTarget;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 120) + "px";
            }}
          />
          <button
            onClick={handleSend}
            disabled={!body.trim() || sending}
            className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-xl disabled:opacity-40 flex-shrink-0 h-[38px]"
          >
            {sending ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}