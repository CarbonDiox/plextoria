"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type BannedUser = {
  id: string;
  username: string;
  banReason: string | null;
  bannedUntil: string | null;
  bannedAt: string | null;
  bannedByUser: { username: string } | null;
};

export function BannedUsersList({
  users,
  isSuperMod,
}: {
  users: BannedUser[];
  isSuperMod: boolean;
}) {
  const router = useRouter();
  const [unbanning, setUnbanning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUnban = async (userId: string) => {
    setUnbanning(userId);
    setError(null);
    const res = await fetch("/api/mod/unban", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
    }
    setUnbanning(null);
    router.refresh();
  };

  if (users.length === 0) {
    return (
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
        No users are currently banned.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {error && <div className="text-[11px] text-[#e24b4a] mb-1">{error}</div>}
      {users.map((user) => {
        const isPermanent = !user.bannedUntil;
        const isExpired = user.bannedUntil && new Date(user.bannedUntil) < new Date();
        return (
          <div
            key={user.id}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-xl px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[13px] font-medium text-[#e24b4a]">{user.username}</span>
                <span
                  className={`text-[9px] px-2 py-0.5 rounded border ${
                    isPermanent
                      ? "bg-[#2d0a0a] text-[#e24b4a] border-[#e24b4a33]"
                      : isExpired
                      ? "bg-[#1e1c2a] text-[#6a6780] border-[#2d2b3e]"
                      : "bg-[#2d1a0a] text-[#f97316] border-[#f9731628]"
                  }`}
                >
                  {isPermanent ? "Permanent" : isExpired ? "Expired" : `Until ${new Date(user.bannedUntil!).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
                </span>
              </div>

              {user.banReason && (
                <div className="text-[11px] text-[#9490b0]">
                  <span className="text-[#6a6780]">Reason: </span>{user.banReason}
                </div>
              )}

              <div className="flex items-center gap-3 flex-wrap">
                {user.bannedAt && (
                  <span className="text-[10px] text-[#6a6780]">
                    Banned {new Date(user.bannedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
                {user.bannedByUser && (
                  <span className="text-[10px] text-[#6a6780]">
                    by {user.bannedByUser.username}
                  </span>
                )}
              </div>
            </div>

            {isSuperMod && (
              <button
                onClick={() => handleUnban(user.id)}
                disabled={unbanning === user.id}
                className="text-[10px] text-[#22c55e] hover:opacity-70 disabled:opacity-40 transition-opacity flex-shrink-0"
              >
                {unbanning === user.id ? "Unbanning..." : "Unban"}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
