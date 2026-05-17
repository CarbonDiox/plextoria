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
  const [mode, setMode] = useState<"grant" | "revoke">("grant");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!userId || !badgeId) return;
    setStatus("loading");
    setError("");

    const res = await fetch(`/api/admin/badges/${mode}`, {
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
          No badges in the database yet.
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            {(["grant", "revoke"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setStatus("idle"); setError(""); }}
                className={`text-[11px] px-3 py-1.5 rounded-lg border ${
                  mode === m
                    ? m === "grant"
                      ? "border-[#f9731655] text-[#f97316] bg-[#7c3f0f22]"
                      : "border-[#e24b4a55] text-[#e24b4a] bg-[#200e0e]"
                    : "border-[#2d2b3e] text-[#9490b0] bg-[#1e1c2a]"
                }`}
              >
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>

          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">User</label>
            <select
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none cursor-pointer"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            >
              <option value="">Select a user...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.username}</option>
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
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a]">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!userId || !badgeId || status === "loading"}
            className={`text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 w-full ${
              mode === "revoke" ? "bg-[#e24b4a]" : "bg-[#f97316]"
            }`}
          >
            {status === "loading" && (mode === "grant" ? "Granting..." : "Revoking...")}
            {status === "success" && (mode === "grant" ? "✓ Badge granted" : "✓ Badge revoked")}
            {status === "error" && "Try again"}
            {status === "idle" && (mode === "grant" ? "Grant badge" : "Revoke badge")}
          </button>
        </>
      )}
    </div>
  );
}