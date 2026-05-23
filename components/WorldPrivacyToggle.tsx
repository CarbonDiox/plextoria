"use client";

import { useState } from "react";

interface Props {
  gameId: string;
  initialIsPrivate: boolean;
}

export function WorldPrivacyToggle({ gameId, initialIsPrivate }: Props) {
  const [isPrivate, setIsPrivate] = useState(initialIsPrivate);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleToggle(value: boolean) {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/creator/world/privacy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, isPrivate: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setIsPrivate(value);
      setSuccess(value ? "World set to private. Only you can join." : "World is public again.");
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[#0f0e18] border border-[#2d2b3e] rounded-xl p-4 flex flex-col gap-3">
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">
        Visibility
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#e8e6f0] mb-0.5">
            Private mode
          </div>
          <div className="text-[10px] text-[#9490b0]">
            When enabled, only you can join. Your world stays listed but players cannot connect.
          </div>
        </div>

        <button
          onClick={() => handleToggle(!isPrivate)}
          disabled={loading}
          className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${
            isPrivate ? "bg-[#f97316]" : "bg-[#2d2b3e]"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
              isPrivate ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {isPrivate && (
        <div className="bg-[#2d1a0a] border border-[#f9731630] rounded-lg px-3 py-2 text-[10px] text-[#f97316]">
          Your world is currently private. Players will see it listed but cannot join.
        </div>
      )}

      {loading && <div className="text-[10px] text-[#9490b0]">Saving...</div>}
      {error && <div className="text-[10px] text-[#e24b4a]">{error}</div>}
      {success && <div className="text-[10px] text-[#22c55e]">{success}</div>}
    </div>
  );
}
