"use client";

import { useState } from "react";

type RestartResult = {
  id: string;
  title: string;
  success: boolean;
  error?: string;
};

export function RestartAllGames() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RestartResult[] | null>(null);

  async function handleRestart() {
    setLoading(true);
    setResults(null);
    try {
      const res = await fetch("/api/admin/games/restart-all", { method: "POST" });
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  const succeeded = results?.filter((r) => r.success) ?? [];
  const failed = results?.filter((r) => !r.success) ?? [];

  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-[13px] font-medium text-[#e8e6f0]">Restart all live games</div>
          <div className="text-[11px] text-[#9490b0] mt-0.5">
            Stops and restarts every live game server on the orchestrator.
          </div>
        </div>
        <button
          onClick={handleRestart}
          disabled={loading}
          className="bg-[#f97316] hover:bg-[#ea6c10] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[11px] font-medium px-3 py-1.5 rounded-lg transition-colors flex-shrink-0"
        >
          {loading ? "Restarting..." : "Restart all"}
        </button>
      </div>

      {results !== null && (
        <div className="mt-3 flex flex-col gap-1.5">
          {results.length === 0 && (
            <div className="text-[11px] text-[#6a6780]">No live games found.</div>
          )}
          {succeeded.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-2 text-[11px] text-[#22c55e]"
            >
              <span className="text-[10px]">✓</span>
              <span>{r.title}</span>
            </div>
          ))}
          {failed.map((r) => (
            <div key={r.id} className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2 text-[11px] text-[#e24b4a]">
                <span className="text-[10px]">✗</span>
                <span>{r.title}</span>
              </div>
              {r.error && (
                <div className="text-[10px] text-[#6a6780] pl-4">{r.error}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
