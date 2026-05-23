"use client";

import { useState } from "react";

interface Props {
  gameId: string;
  initialCreativeMode: boolean;
  disabled?: boolean;
}

export function WorldSettings({ gameId, initialCreativeMode, disabled }: Props) {
  const [creativeMode, setCreativeMode] = useState(initialCreativeMode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleToggle(value: boolean) {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/creator/world/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, creativeMode: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setCreativeMode(value);
      setSuccess(value ? "Creative mode enabled." : "Creative mode disabled.");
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
        World settings
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#e8e6f0] mb-0.5">
            Creative mode
          </div>
          <div className="text-[10px] text-[#9490b0]">
            Players can access all blocks and items freely. Server restarts when changed.
          </div>
        </div>

        <button
          onClick={() => handleToggle(!creativeMode)}
          disabled={loading || disabled}
          className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${
            creativeMode ? "bg-[#f97316]" : "bg-[#2d2b3e]"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
              creativeMode ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {loading && (
        <div className="text-[10px] text-[#9490b0]">
          Applying... server is restarting.
        </div>
      )}
      {error && <div className="text-[10px] text-[#e24b4a]">{error}</div>}
      {success && <div className="text-[10px] text-[#22c55e]">{success}</div>}
    </div>
  );
}
