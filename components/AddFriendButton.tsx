"use client";

import { useState } from "react";

export function AddFriendButton({ receiverId }: { receiverId: string }) {
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">("idle");

  const handleClick = async () => {
    setStatus("pending");

    const res = await fetch("/api/friends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId }),
    });

    const data = await res.json();

    if (!res.ok) {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
      return;
    }

    setStatus("sent");
  };

  return (
    <button
      onClick={handleClick}
      disabled={status === "pending" || status === "sent"}
      className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-60"
    >
      {status === "idle" && "Add friend"}
      {status === "pending" && "Sending..."}
      {status === "sent" && "Request sent ✓"}
      {status === "error" && "Try again"}
    </button>
  );
}
