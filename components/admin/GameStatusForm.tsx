"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type GameStatus = "LIVE" | "REJECTED" | "SUSPENDED" | "PENDING_REVIEW" | "DRAFT";

export function GameStatusForm({ gameId, currentStatus }: { gameId: string; currentStatus: GameStatus }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showReason, setShowReason] = useState<"suspend" | "reject" | null>(null);
  const [reason, setReason] = useState("");

  const handleAction = async (action: string, actionReason?: string) => {
    setLoading(true);
    await fetch("/api/admin/games/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, action, reason: actionReason ?? null }),
    });
    setLoading(false);
    setShowReason(null);
    setReason("");
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-2">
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
            onClick={() => setShowReason(showReason === "suspend" ? null : "suspend")}
            disabled={loading}
            className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            Suspend
          </button>
        )}
        {currentStatus !== "REJECTED" && (
          <button
            onClick={() => setShowReason(showReason === "reject" ? null : "reject")}
            disabled={loading}
            className="bg-[#e24b4a] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            Reject
          </button>
        )}
      </div>

      {showReason && (
        <div className="flex gap-2 mt-1">
          <input
            type="text"
            placeholder={`Reason for ${showReason}ing (optional)`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="flex-1 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[11px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
          />
          <button
            onClick={() => handleAction(showReason, reason)}
            disabled={loading}
            className={`text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40 ${
              showReason === "suspend" ? "bg-[#f97316]" : "bg-[#e24b4a]"
            }`}
          >
            Confirm
          </button>
          <button
            onClick={() => { setShowReason(null); setReason(""); }}
            className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1.5 rounded-lg"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}