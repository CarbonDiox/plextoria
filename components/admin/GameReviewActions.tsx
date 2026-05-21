"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function GameReviewActions({ gameId }: { gameId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleAction = async (action: "approve" | "reject") => {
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
    <div className="flex gap-2">
      <button
        onClick={() => handleAction("approve")}
        disabled={loading}
        className="bg-[#22c55e] text-white text-[11px] font-medium px-4 py-1.5 rounded-lg disabled:opacity-40"
      >
        Approve
      </button>
      <button
        onClick={() => handleAction("reject")}
        disabled={loading}
        className="bg-[#e24b4a] text-white text-[11px] font-medium px-4 py-1.5 rounded-lg disabled:opacity-40"
      >
        Reject
      </button>
      <Link
        href={`/worlds/${gameId}`}
        target="_blank"
        className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] font-medium px-4 py-1.5 rounded-lg flex items-center"
      >
        ▶ Play
      </Link>
    </div>
  );
}