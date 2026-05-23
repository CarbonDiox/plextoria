"use client";

import { useState } from "react";

interface Props {
  currentMessage: string | null;
  currentType: string | null;
  isActive: boolean;
}

export function AnnouncementForm({ currentMessage, currentType, isActive }: Props) {
  const [message, setMessage] = useState(currentMessage ?? "");
  const [type, setType] = useState(currentType ?? "info");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, type, isActive: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setSuccess("Announcement published.");
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDismiss() {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/admin/announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: false }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setSuccess("Announcement cleared.");
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {isActive && (
        <div className="bg-[#1a1c0a] border border-[#3b6d1128] rounded-lg px-3 py-2 text-[11px] text-[#639922]">
          Active: &quot;{currentMessage}&quot;
        </div>
      )}

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Announcement message..."
        rows={2}
        className="bg-[#0f0e18] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] placeholder-[#6a6780] resize-none focus:outline-none focus:border-[#f97316]"
      />

      <div className="flex items-center gap-2">
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-[#0f0e18] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] focus:outline-none focus:border-[#f97316]"
        >
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="maintenance">Maintenance</option>
        </select>

        <button
          onClick={handleSubmit}
          disabled={loading || message.trim() === ""}
          className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
        >
          {loading ? "Saving..." : "Publish"}
        </button>

        {isActive && (
          <button
            onClick={handleDismiss}
            disabled={loading}
            className="bg-[#2d0a0a] text-[#e24b4a] border border-[#e24b4a33] text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            Clear
          </button>
        )}
      </div>

      {error && <div className="text-[10px] text-[#e24b4a]">{error}</div>}
      {success && <div className="text-[10px] text-[#22c55e]">{success}</div>}
    </div>
  );
}
