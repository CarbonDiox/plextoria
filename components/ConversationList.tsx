"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AvatarHead } from "@/components/AvatarHead";
import { defaultAvatar } from "@/components/Avatar";

type Conversation = {
  id: string;
  updatedAt: string;
  other: {
    id: string;
    username: string;
    avatarData: unknown;
    lastSeenAt: string | null;
    badges: { badge: { sortOrder: number; color: string } }[];
  };
  messages: { body: string; senderId: string }[];
  unread: number;
};

type SearchUser = { id: string; username: string };

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

function getOnlineDot(lastSeenAt: string | null): string {
  if (!lastSeenAt) return "#6a6780";
  const diffMins = (Date.now() - new Date(lastSeenAt).getTime()) / 1000 / 60;
  if (diffMins < 5) return "#22c55e";
  if (diffMins < 60) return "#f97316";
  return "#6a6780";
}

export function ConversationList({
  conversations,
  activeId,
  currentUserId,
  allUsers,
}: {
  conversations: Conversation[];
  activeId: string | null;
  currentUserId: string;
  allUsers: SearchUser[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [newSearch, setNewSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [starting, setStarting] = useState(false);

  const filteredConversations = search
    ? conversations.filter(c =>
        c.other.username.toLowerCase().includes(search.toLowerCase())
      )
    : conversations;

  const filteredUsers = newSearch.length > 0
    ? allUsers.filter(u =>
        u.id !== currentUserId &&
        u.username.toLowerCase().includes(newSearch.toLowerCase())
      ).slice(0, 8)
    : [];

  const handleStartConversation = async (userId: string) => {
    setStarting(true);
    const res = await fetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otherUserId: userId }),
    });
    if (res.ok) {
      const data = await res.json();
      setShowNew(false);
      setNewSearch("");
      router.push(`/messages?c=${data.conversationId}`);
      router.refresh();
    }
    setStarting(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#2d2b3e] flex items-center justify-between flex-shrink-0">
        <div className="text-[13px] font-medium text-[#e8e6f0]">Messages</div>
        <button
          onClick={() => setShowNew(v => !v)}
          className="text-[11px] text-[#f97316] hover:opacity-70 transition-opacity"
        >
          + New
        </button>
      </div>

      {/* New conversation search */}
      {showNew && (
        <div className="px-3 py-2 border-b border-[#2d2b3e] relative flex-shrink-0">
          <input
            value={newSearch}
            onChange={e => setNewSearch(e.target.value)}
            placeholder="Search users..."
            autoFocus
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
          />
          {filteredUsers.length > 0 && (
            <div className="absolute left-3 right-3 top-full mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg overflow-hidden z-10 shadow-lg">
              {filteredUsers.map(user => (
                <button
                  key={user.id}
                  onClick={() => handleStartConversation(user.id)}
                  disabled={starting}
                  className="w-full px-3 py-2 text-left text-[12px] text-[#e8e6f0] hover:bg-[#2d2b3e] transition-colors disabled:opacity-40"
                >
                  {user.username}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search existing */}
      {conversations.length > 0 && (
        <div className="px-3 py-2 border-b border-[#2d2b3e] flex-shrink-0">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
          />
        </div>
      )}

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="text-center text-[12px] text-[#6a6780] py-8 px-4">
            {conversations.length === 0
              ? "No conversations yet. Start one with + New."
              : "No conversations match your search."}
          </div>
        ) : (
          filteredConversations.map(c => {
            const isActive = c.id === activeId;
            const lastMsg = c.messages[0];
            const badgeColor = getHighestBadgeColor(c.other.badges);
            const onlineDot = getOnlineDot(c.other.lastSeenAt);
            const preview = lastMsg
              ? (lastMsg.senderId === currentUserId ? "You: " : "") + lastMsg.body
              : "No messages yet";

            return (
              <button
                key={c.id}
                onClick={() => router.push(`/messages?c=${c.id}`)}
                className={`w-full flex items-center gap-3 px-3 py-3 text-left transition-colors border-b border-[#2d2b3e] last:border-b-0 ${
                  isActive ? "bg-[#2d2b3e]" : "hover:bg-[#1e1c2a]"
                }`}
              >
                <div className="relative flex-shrink-0">
                  <Link
                    href={`/users/${c.other.username}`}
                    onClick={e => e.stopPropagation()}
                    className="w-9 h-9 rounded-lg overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] flex items-end justify-center hover:opacity-80 transition-opacity"
                  >
                    <AvatarHead
                      data={{ ...defaultAvatar, ...(c.other.avatarData as object ?? {}) }}
                      size={34}
                    />
                  </Link>
                  <span
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#16151f]"
                    style={{ background: onlineDot }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <Link
                      href={`/users/${c.other.username}`}
                      onClick={e => e.stopPropagation()}
                      className="text-[12px] font-medium truncate hover:underline"
                      style={{ color: badgeColor ?? "#e8e6f0" }}
                    >
                      {c.other.username}
                    </Link>
                    {c.unread > 0 && (
                      <span className="bg-[#e24b4a] text-white text-[9px] font-medium w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0">
                        {c.unread > 9 ? "9+" : c.unread}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#6a6780] truncate">
                    {preview}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}