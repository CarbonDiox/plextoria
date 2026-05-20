"use client";

import { useState } from "react";

interface PlayButtonProps {
  gameId: string;
  serverHost: string;
  port: number;
}

export function PlayButton({ gameId, serverHost, port }: PlayButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePlay() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/play-token/generate", {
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

      const { token, username } = await res.json();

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
    <div className="flex flex-col items-end gap-1 flex-shrink-0">
      <button
        onClick={handlePlay}
        disabled={loading}
        className="bg-[#f97316] text-white text-[14px] font-medium px-6 py-2.5 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? "Loading..." : "▶ Play"}
      </button>
      {error && (
        <span className="text-[11px] text-[#e24b4a]">{error}</span>
      )}
    </div>
  );
}
