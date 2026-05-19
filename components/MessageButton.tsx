"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function MessageButton({ otherUserId }: { otherUserId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    const res = await fetch("/api/messages/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otherUserId }),
    });
    if (res.ok) {
      const data = await res.json();
      router.push(`/messages?c=${data.conversationId}`);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg disabled:opacity-40 hover:border-[#f9731655] transition-colors"
    >
      {loading ? "..." : "Message"}
    </button>
  );
}
