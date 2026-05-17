"use client";

import { useState } from "react";
import Link from "next/link";

type User = {
  id: string;
  username: string;
  createdAt: Date;
  lastSeenAt: Date | null;
  isStaff: boolean;
  badgeColor: string | null;
};

function isOnline(lastSeenAt: Date | null): boolean {
  if (!lastSeenAt) return false;
  return Date.now() - new Date(lastSeenAt).getTime() < 5 * 60 * 1000;
}

function getOnlineColor(lastSeenAt: Date | null): string {
  if (!lastSeenAt) return "#6a6780";
  const diffMins = (Date.now() - new Date(lastSeenAt).getTime()) / 1000 / 60;
  if (diffMins < 5) return "#22c55e";
  if (diffMins < 60) return "#f97316";
  return "#6a6780";
}

export function UserList({
  users,
  totalUsers,
  currentUserId,
  friendIds,
}: {
  users: User[];
  totalUsers: number;
  currentUserId: string | null;
  friendIds: string[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All users");

  const filters = ["All users", "Online", "Friends", "Staff"];

  const filtered = users.filter((user) => {
    const matchesSearch =
      search === "" || user.username.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All users" ||
      (filter === "Online" && isOnline(user.lastSeenAt)) ||
      (filter === "Friends" && friendIds.includes(user.id)) ||
      (filter === "Staff" && user.isStaff);

    return matchesSearch && matchesFilter;
  });

  const staff = filtered.filter(u => u.isStaff);
  const community = filtered.filter(u => !u.isStaff);

  const colors = ["#f97316", "#378add", "#1d9e75", "#534ab7", "#e24b4a", "#ba7517"];

  return (
    <>
      <input
        type="text"
        placeholder={`Search ${totalUsers.toLocaleString()} users...`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              filter === f
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {staff.length > 0 && (
        <>
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">
            Plextoria Staff
          </div>
          {staff.map((user) => {
            const color = colors[user.username.charCodeAt(0) % colors.length];
            const onlineColor = getOnlineColor(user.lastSeenAt);
            return (
              <div
                key={user.id}
                className="bg-[#16151f] rounded-xl p-3 flex items-center gap-3 mb-2 border transition-colors"
                style={{ borderColor: "#e24b4a33" }}
              >
                <div className="relative flex-shrink-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-medium text-white"
                    style={{ background: color }}
                  >
                    {user.username.slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#16151f]"
                    style={{ background: onlineColor }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <Link
                      href={`/users/${user.username}`}
                      className="text-[13px] font-medium hover:opacity-80 transition-opacity"
                      style={{ color: user.badgeColor ?? "#e8e6f0" }}
                    >
                      {user.username}
                    </Link>
                    {currentUserId === user.id && (
                      <span className="text-[9px] text-[#9490b0]">(you)</span>
                    )}
                    <span className="text-[9px] px-1.5 py-0.5 rounded border bg-[#2d0a0a] text-[#e24b4a] border-[#e24b4a33]">
                      Staff
                    </span>
                  </div>
                  <div className="text-[10px] text-[#9490b0]">
                    Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </div>
                </div>
                {currentUserId !== user.id && (
                  <button className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[10px] px-3 py-1 rounded-md flex-shrink-0">
                    Message
                  </button>
                )}
              </div>
            );
          })}
        </>
      )}

      {community.length > 0 && (
        <>
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2 mt-4">
            Community
          </div>
          {community.map((user) => {
            const color = colors[user.username.charCodeAt(0) % colors.length];
            const onlineColor = getOnlineColor(user.lastSeenAt);
            return (
              <div
                key={user.id}
                className="bg-[#16151f] rounded-xl p-3 flex items-center gap-3 mb-2 border border-[#2d2b3e] transition-colors"
              >
                <div className="relative flex-shrink-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-medium text-white"
                    style={{ background: color }}
                  >
                    {user.username.slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#16151f]"
                    style={{ background: onlineColor }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <Link
                      href={`/users/${user.username}`}
                      className="text-[13px] font-medium hover:opacity-80 transition-opacity"
                      style={{ color: user.badgeColor ?? "#e8e6f0" }}
                    >
                      {user.username}
                    </Link>
                    {currentUserId === user.id && (
                      <span className="text-[9px] text-[#9490b0]">(you)</span>
                    )}
                  </div>
                  <div className="text-[10px] text-[#9490b0]">
                    Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                  </div>
                </div>
                {currentUserId !== user.id && (
                  <button className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[10px] px-3 py-1 rounded-md flex-shrink-0">
                    Add friend
                  </button>
                )}
              </div>
            );
          })}
        </>
      )}

      {filtered.length === 0 && (
        <div className="text-[12px] text-[#6a6780] text-center py-8">
          No users found.
        </div>
      )}

      <div className="text-center text-[11px] text-[#9490b0] mt-4">
        Showing {filtered.length} of {totalUsers.toLocaleString()} ·{" "}
        <span className="text-[#f97316] cursor-pointer">Load more</span>
      </div>
    </>
  );
}
