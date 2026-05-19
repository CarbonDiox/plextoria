"use client";

import { useState } from "react";

type SearchUser = { id: string; username: string };

type Conversation = {
  id: string;
  updatedAt: string;
  other: { id: string; username: string };
  lastMessage: { body: string; createdAt: string } | null;
  messageCount: number;
};

type Message = {
  id: string;
  body: string;
  createdAt: string;
  sender: { id: string; username: string };
};

type Thread = {
  id: string;
  participantA: { id: string; username: string };
  participantB: { id: string; username: string };
  messages: Message[];
};

export function ModMessageViewer({ users }: { users: SearchUser[] }) {
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(false);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);

  const filtered = search.length > 0
    ? users.filter(u => u.username.toLowerCase().includes(search.toLowerCase())).slice(0, 8)
    : [];

  const handleSelectUser = async (user: SearchUser) => {
    setSelectedUser(user);
    setSearch("");
    setConversations([]);
    setActiveThread(null);
    setLoadingConvs(true);

    const res = await fetch(`/api/mod/messages?userId=${user.id}`);
    if (res.ok) {
      const data = await res.json();
      setConversations(data.conversations);
    }
    setLoadingConvs(false);
  };

  const handleSelectConversation = async (conversationId: string) => {
    if (activeThread?.id === conversationId) {
      setActiveThread(null);
      return;
    }
    setLoadingThread(true);
    const res = await fetch(`/api/mod/messages/${conversationId}`);
    if (res.ok) {
      const data = await res.json();
      setActiveThread(data);
    }
    setLoadingThread(false);
  };

  const formatTime = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }) + " " + date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* User search */}
      {!selectedUser ? (
        <div className="relative">
          <label className="text-[10px] text-[#9490b0] block mb-1">Search user</label>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Username..."
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
          />
          {filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg overflow-hidden z-10 max-h-48 overflow-y-auto shadow-lg">
              {filtered.map(user => (
                <button
                  key={user.id}
                  onClick={() => handleSelectUser(user)}
                  className="w-full px-3 py-2 text-left text-[12px] text-[#e8e6f0] hover:bg-[#2d2b3e] transition-colors"
                >
                  {user.username}
                </button>
              ))}
            </div>
          )}
          {search.length > 0 && filtered.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#6a6780] z-10">
              No users found.
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2">
          <div className="text-[12px] font-medium text-[#e8e6f0]">{selectedUser.username}</div>
          <button
            onClick={() => { setSelectedUser(null); setConversations([]); setActiveThread(null); }}
            className="text-[10px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors"
          >
            Change
          </button>
        </div>
      )}

      {/* Conversations */}
      {loadingConvs && (
        <div className="text-[12px] text-[#6a6780]">Loading conversations...</div>
      )}

      {!loadingConvs && selectedUser && conversations.length === 0 && (
        <div className="text-[12px] text-[#6a6780]">No conversations found.</div>
      )}

      {conversations.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-[10px] text-[#6a6780] uppercase tracking-widest">
            {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
          </div>
          {conversations.map(c => (
            <div key={c.id} className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg overflow-hidden">
              <button
                onClick={() => handleSelectConversation(c.id)}
                className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#1e1c2a] transition-colors"
              >
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-medium text-[#e8e6f0]">
                      {selectedUser?.username}
                    </span>
                    <span className="text-[10px] text-[#6a6780]">↔</span>
                    <span className="text-[12px] font-medium text-[#e8e6f0]">
                      {c.other.username}
                    </span>
                    <span className="text-[10px] text-[#6a6780] ml-auto flex-shrink-0">
                      {c.messageCount} msg{c.messageCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {c.lastMessage && (
                    <div className="text-[10px] text-[#6a6780] truncate">
                      {c.lastMessage.body}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-[#9490b0] ml-3 flex-shrink-0">
                  {activeThread?.id === c.id ? "▲" : "▼"}
                </span>
              </button>

              {/* Thread */}
              {activeThread?.id === c.id && (
                <div className="border-t border-[#2d2b3e] px-3 py-3 flex flex-col gap-2 max-h-80 overflow-y-auto">
                  {loadingThread ? (
                    <div className="text-[12px] text-[#6a6780]">Loading...</div>
                  ) : (
                    activeThread.messages.map(m => (
                      <div key={m.id} className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-[#f97316]">
                            {m.sender.username}
                          </span>
                          <span className="text-[9px] text-[#6a6780]">
                            {formatTime(m.createdAt)}
                          </span>
                        </div>
                        <div className="text-[12px] text-[#e8e6f0] leading-relaxed bg-[#16151f] rounded-lg px-3 py-2">
                          {m.body}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
