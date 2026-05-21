"use client";

import Link from "next/link";

type Player = {
  userId: string;
  username: string;
  badgeColor: string | null;
};

const GRID_CAP = 10;

export function PlayersOnline({
  players,
  totalCount,
}: {
  players: Player[];
  totalCount: number;
}) {
  const visible = players.slice(0, GRID_CAP);
  const overflow = players.length - visible.length;

  if (totalCount === 0) {
    return (
      <div className="text-[12px] text-[#6a6780]">No players online right now.</div>
    );
  }

  if (visible.length === 0) {
    const guestCount = totalCount - players.length;
    return (
      <div className="text-[12px] text-[#6a6780]">
        No registered players online{guestCount > 0 ? `, ${guestCount} guest${guestCount === 1 ? "" : "s"} playing` : "."}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {visible.map((player) => (
        <Link
          key={player.username}
          href={`/users/${player.username}`}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#0a0a0a] border border-[#2d2b3e] group-hover:border-[#f97316] transition-colors">
            <img
              src={`/api/skins/${player.userId}?view=head`}
              alt={player.username}
              className="w-full h-full object-cover"
            />
          </div>
          <span
            className="text-[10px] max-w-[48px] truncate"
            style={{ color: player.badgeColor ?? "#9490b0" }}
          >
            {player.username}
          </span>
        </Link>
      ))}
      {overflow > 0 && (
        <div className="text-[11px] text-[#6a6780] self-start mt-1">
          ... and {overflow} more
        </div>
      )}
    </div>
  );
}