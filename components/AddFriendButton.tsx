"use client";

import { useState } from "react";

type FriendState = "none" | "pending" | "friends";

export function AddFriendButton({
  receiverId,
  initialState = "none",
}: {
  receiverId: string;
  initialState?: FriendState;
}) {
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">(
    initialState === "pending" ? "sent" : "idle"
  );

  if (initialState === "friends") {
    return (
      <button
        disabled
        className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1.5 rounded-lg cursor-not-allowed"
      >
        Friends ✓
      </button>
    );
  }

  const handleClick = async () => {
    setStatus("pending");

    const res = await fetch("/api/friends", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId }),
    });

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