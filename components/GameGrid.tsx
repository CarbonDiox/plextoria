"use client";

import { useState } from "react";
import Link from "next/link";

const categoryEmoji: Record<string, string> = {
  SANDBOX: "🟫", BUILDING: "🏗️", ADVENTURE: "🗺️", SURVIVAL: "🌲",
  ROLEPLAY: "🎭", RPG: "⚔️", ACTION: "💥", RACING: "🏎️",
  HORROR: "👁️", TYCOON: "💰", PARKOUR: "🏃", PUZZLE: "🧩",
};

const categoryColors: Record<string, { bg: string; color: string }> = {
  SANDBOX: { bg: "#1c1200", color: "#ba7517" },
  BUILDING: { bg: "#1a1200", color: "#d4a017" },
  ADVENTURE: { bg: "#0a1a0a", color: "#3b6d11" },
  SURVIVAL: { bg: "#0a1a0a", color: "#1d9e75" },
  ROLEPLAY: { bg: "#1c1200", color: "#ba7517" },
  RPG: { bg: "#110e22", color: "#7f77dd" },
  ACTION: { bg: "#0e1d34", color: "#378add" },
  RACING: { bg: "#1a0e0e", color: "#e24b4a" },
  HORROR: { bg: "#100e20", color: "#534ab7" },
  TYCOON: { bg: "#1a1a0a", color: "#d4a017" },
  PARKOUR: { bg: "#0a1a1a", color: "#1d9e75" },
  PUZZLE: { bg: "#1a0a1a", color: "#7f77dd" },
};

const categories = ["All", "Action", "Adventure", "Roleplay", "Survival", "Racing", "Horror", "Tycoon"];

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

type Game = {
  id: string;
  title: string;
  description: string;
  category: string;
  thumbnailUrl: string | null;
  status?: string;
  _count: { sessions: number };
  developers: {
    user: {
      username: string;
      badges: { badge: { sortOrder: number; color: string } }[];
    };
  }[];
};

const statusBadge = (status: string) => {
  switch (status) {
    case "PENDING_REVIEW": return "bg-[#1a1c0a] text-[#639922] border border-[#3b6d1128]";
    case "REJECTED": return "bg-[#200e0e] text-[#e24b4a] border border-[#e24b4a28]";
    case "SUSPENDED": return "bg-[#200e0e] text-[#e24b4a] border border-[#e24b4a28]";
    default: return "bg-[#1e1c2a] text-[#9490b0] border border-[#2d2b3e]";
  }
};

function WorldCard({ game, showStatus }: { game: Game; showStatus?: boolean }) {
  const theme = categoryColors[game.category] ?? { bg: "#16151f", color: "#9490b0" };
  const emoji = categoryEmoji[game.category] ?? "🌍";
  const playingNow = game._count.sessions;
  const shortDesc = game.description.length > 50
    ? game.description.slice(0, 50) + "..."
    : game.description;
  const ownerUser = game.developers[0]?.user;
  const ownerUsername = ownerUser?.username ?? null;
  const ownerBadgeColor = ownerUser ? getHighestBadgeColor(ownerUser.badges) : null;

  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden hover:border-[#4a4860] transition-colors block">
      <Link href={`/worlds/${game.id}`} className="block">
        <div
          className="h-[76px] flex items-center justify-center text-3xl"
          style={{ background: theme.bg, color: theme.color }}
        >
          {game.thumbnailUrl ? (
            <img src={game.thumbnailUrl} alt={game.title} className="w-full h-full object-cover" />
          ) : (
            emoji
          )}
        </div>
        <div className="p-2 pb-0">
          <div className="text-[12px] font-medium text-[#e8e6f0] mb-0.5 truncate">
            {game.title}
          </div>
        </div>
      </Link>
      <div className="px-2 pb-2">
        {ownerUsername && (
          <div className="text-[10px] mb-0.5 truncate text-[#6a6780]">
            by{" "}
            <Link
              href={`/users/${ownerUsername}`}
              className="hover:underline"
              style={{ color: ownerBadgeColor ?? "#9490b0" }}
            >
              {ownerUsername}
            </Link>
          </div>
        )}
        <div className="text-[10px] text-[#6a6780] mb-1 leading-relaxed">
          {shortDesc}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#9490b0]">
          <span className="bg-[#7c3f0f33] text-[#f97316] text-[10px] px-1.5 py-0.5 rounded">
            {game.category.charAt(0) + game.category.slice(1).toLowerCase()}
          </span>
          {showStatus && game.status && (
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${statusBadge(game.status)}`}>
              {game.status.replace(/_/g, " ")}
            </span>
          )}
        </div>
        <div className="text-[11px] text-[#9490b0] mt-1">
          🟢 {playingNow} playing
        </div>
      </div>
    </div>
  );
}

export function GameGrid({
  games,
  totalGames,
  ownWorlds = [],
}: {
  games: Game[];
  totalGames: number;
  ownWorlds?: Game[];
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = games.filter((game) => {
    const matchesSearch =
      search === "" ||
      game.title.toLowerCase().includes(search.toLowerCase()) ||
      game.description.toLowerCase().includes(search.toLowerCase()) ||
      (game.developers[0]?.user.username.toLowerCase().includes(search.toLowerCase()) ?? false);
    const matchesCategory =
      activeCategory === "All" ||
      game.category === activeCategory.toUpperCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      {/* Owner's non-LIVE worlds pinned at top */}
      {ownWorlds.length > 0 && (
        <div className="mb-6">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
            Your worlds
          </div>
          <div className="grid grid-cols-3 gap-3">
            {ownWorlds.map((world) => (
              <WorldCard key={world.id} game={world} showStatus />
            ))}
          </div>
        </div>
      )}

      <input
        type="text"
        placeholder={`Search ${totalGames} worlds...`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              activeCategory === cat
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">
          {filtered.length} worlds
        </div>
        <select className="bg-[#16151f] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-2 py-1 rounded-md outline-none cursor-pointer">
          <option>Most popular</option>
          <option>Newest</option>
          <option>Top rated</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-12 text-center">
          <div className="text-[32px] mb-3">🌍</div>
          <div className="text-[14px] font-medium text-[#e8e6f0] mb-2">No worlds found</div>
          <div className="text-[12px] text-[#9490b0]">Try a different search or category.</div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 mb-4">
          {filtered.map((game) => (
            <WorldCard key={game.id} game={game} />
          ))}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="text-center text-[11px] text-[#9490b0]">
          Showing {filtered.length} of {totalGames} ·{" "}
          <span className="text-[#f97316] cursor-pointer">Load more</span>
        </div>
      )}
    </>
  );
}