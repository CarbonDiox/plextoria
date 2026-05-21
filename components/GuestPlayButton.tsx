"use client";

import { useState } from "react";

export function GuestPlayButton({ gameId }: { gameId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGuestPlay() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/play-token/guest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to start game");
        setLoading(false);
        return;
      }

      const { token, username, serverHost, port } = await res.json();

      const params = new URLSearchParams({
        address: serverHost,
        port: port.toString(),
        name: username,
        password: token,
      });

      window.open(`https://game.plextoria.com?${params.toString()}`, "_blank");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleGuestPlay}
        disabled={loading}
        className="text-[11px] text-[#6a6780] hover:text-[#9490b0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Loading..." : "Play as Guest"}
      </button>
      {error && (
        <span className="text-[10px] text-[#e24b4a]">{error}</span>
      )}
    </div>
  );
}
