"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type GameStatus = "LIVE" | "REJECTED" | "SUSPENDED" | "PENDING_REVIEW" | "DRAFT";

export function GameStatusForm({ gameId, currentStatus }: { gameId: string; currentStatus: GameStatus }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: string) => {
    setLoading(true);
    await fetch("/api/admin/games/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, action }),
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {currentStatus !== "LIVE" && (
        <button
          onClick={() => handleAction(currentStatus === "PENDING_REVIEW" ? "approve" : "restore")}
          disabled={loading}
          className="bg-[#22c55e] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
        >
          Set Live
        </button>
      )}
      {currentStatus !== "SUSPENDED" && (
        <button
          onClick={() => handleAction("suspend")}
          disabled={loading}
          className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
        >
          Suspend
        </button>
      )}
      {currentStatus !== "REJECTED" && (
        <button
          onClick={() => handleAction("reject")}
          disabled={loading}
          className="bg-[#e24b4a] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
        >
          Reject
        </button>
      )}
    </div>
  );
}