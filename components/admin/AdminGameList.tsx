"use client";

import { useState } from "react";
import { GameStatusForm } from "./GameStatusForm";

type Game = {
  id: string;
  title: string;
  category: string;
  status: string;
  developers: { user: { username: string } }[];
};

export function AdminGameList({ games }: { games: Game[] }) {
  const [search, setSearch] = useState("");

  const filtered = games.filter((game) =>
    search === "" ||
    game.title.toLowerCase().includes(search.toLowerCase()) ||
    (game.developers[0]?.user.username.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <>
      <input
        type="text"
        placeholder="Search games..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />
      {filtered.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
          No games found.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((game) => (
            <div key={game.id} className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
                    {game.title}
                  </div>
                  <div className="text-[11px] text-[#9490b0]">
                    by {game.developers[0]?.user.username ?? "unknown"} ·{" "}
                    {game.category.charAt(0) + game.category.slice(1).toLowerCase()}
                  </div>
                </div>
                <div className={`text-[9px] px-2 py-1 rounded flex-shrink-0 border ${
                  game.status === "LIVE"
                    ? "bg-[#2d1a0a] text-[#f97316] border-[#f9731628]"
                    : game.status === "SUSPENDED"
                    ? "bg-[#1a0e0e] text-[#e24b4a] border-[#e24b4a28]"
                    : "bg-[#1e1c2a] text-[#9490b0] border-[#2d2b3e]"
                }`}>
                  {game.status.replace("_", " ")}
                </div>
              </div>
              <GameStatusForm gameId={game.id} currentStatus={game.status as any} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
