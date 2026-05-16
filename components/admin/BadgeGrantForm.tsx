"use client";

import { useState } from "react";

type Badge = { id: string; name: string; slug: string };
type User = { id: string; username: string };

export function BadgeGrantForm({
  badges,
  users,
  granterId,
}: {
  badges: Badge[];
  users: User[];
  granterId: string;
}) {
  const [userId, setUserId] = useState("");
  const [badgeId, setBadgeId] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleGrant = async () => {
    if (!userId || !badgeId) return;
    setStatus("loading");
    setError("");

    const res = await fetch("/api/admin/badges/grant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, badgeId, granterId }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }

    setStatus("success");
    setTimeout(() => setStatus("idle"), 3000);
  };

  return (
    <div className="flex flex-col gap-3">
      {badges.length === 0 ? (
        <div className="text-[12px] text-[#6a6780]">
          No badges in the database yet. Add some via Prisma Studio first.
        </div>
      ) : (
        <>
          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">User</label>
            <select
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none cursor-pointer"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            >
              <option value="">Select a user...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">Badge</label>
            <select
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none cursor-pointer"
              value={badgeId}
              onChange={(e) => setBadgeId(e.target.value)}
            >
              <option value="">Select a badge...</option>
              {badges.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a]">
              {error}
            </div>
          )}

          <button
            onClick={handleGrant}
            disabled={!userId || !badgeId || status === "loading"}
            className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 w-full"
          >
            {status === "loading" && "Granting..."}
            {status === "success" && "✓ Badge granted"}
            {status === "error" && "Try again"}
            {status === "idle" && "Grant badge"}
          </button>
        </>
      )}
    </div>
  );
}
