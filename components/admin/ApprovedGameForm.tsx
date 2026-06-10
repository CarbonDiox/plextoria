"use client";

import { useState } from "react";

type ApprovedGame = {
  id: string;
  cdbPackage: string;
  displayName: string;
  description: string;
  thumbnailUrl: string | null;
  isEnabled: boolean;
  sortOrder: number;
  contentWarnings: string[];
  customDownloadUrl: string | null;
};

export function ApprovedGameForm({ initialGames }: { initialGames: ApprovedGame[] }) {
  const [games, setGames] = useState<ApprovedGame[]>(initialGames);
  const [cdbPackage, setCdbPackage] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [customDescription, setCustomDescription] = useState("");
  const [customDownloadUrl, setCustomDownloadUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [versionWarning, setVersionWarning] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  const usingCustomUrl = customDownloadUrl.trim().length > 0;

  const handleAdd = async () => {
    setLoading(true);
    setError("");
    setWarnings([]);
    setSuccess("");

    const res = await fetch("/api/admin/approved-games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cdbPackage: cdbPackage.trim(),
        displayName: displayName.trim() || undefined,
        customDescription: customDescription.trim() || undefined,
        sortOrder,
        customDownloadUrl: customDownloadUrl.trim() || undefined,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }

    if (data.contentWarnings?.length) {
      setWarnings(data.contentWarnings);
    }
    if (data.versionWarning) {
      setVersionWarning(data.versionWarning);
    } else {
      setVersionWarning(null);
    }

    setGames((prev) => {
      const exists = prev.find((g) => g.id === data.game.id);
      if (exists) return prev.map((g) => (g.id === data.game.id ? data.game : g));
      return [...prev, data.game];
    });

    setCdbPackage("");
    setDisplayName("");
    setCustomDescription("");
    setCustomDownloadUrl("");
    setSortOrder(0);
    setSuccess(`"${data.game.displayName}" added successfully.`);
  };

  const handleRemove = async (id: string) => {
    const res = await fetch("/api/admin/approved-games", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    if (res.ok) {
      setGames((prev) => prev.filter((g) => g.id !== id));
    }
  };

  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
      {/* Add form */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-[10px] text-[#6a6780] block mb-1">ContentDB slug (author/name)</label>
            <input
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688] font-mono"
              placeholder="e.g. Luanti/minetest_game"
              value={cdbPackage}
              onChange={(e) => setCdbPackage(e.target.value)}
            />
          </div>
          <div className="w-20">
            <label className="text-[10px] text-[#6a6780] block mb-1">Sort order</label>
            <input
              type="number"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
          </div>
        </div>
        <div>
          <label className="text-[10px] text-[#6a6780] block mb-1">Display name override <span className="text-[#4a4860]">(optional -- uses ContentDB title if blank, required for custom URL)</span></label>
          <input
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
            placeholder="Leave blank to use ContentDB title"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div>
          <label className="text-[10px] text-[#6a6780] block mb-1">Description override <span className="text-[#4a4860]">(optional -- uses ContentDB description if blank, required for custom URL)</span></label>
          <textarea
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688] resize-none h-16 font-sans"
            placeholder="Leave blank to use ContentDB description"
            value={customDescription}
            onChange={(e) => setCustomDescription(e.target.value)}
          />
        </div>
        <div>
          <label className="text-[10px] text-[#6a6780] block mb-1">
            Custom download URL <span className="text-[#4a4860]">(optional -- bypasses ContentDB, must be a Gameclusters GitHub .zip)</span>
          </label>
          <input
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688] font-mono"
            placeholder="https://github.com/Gameclusters/plextoria-games/raw/main/game.zip"
            value={customDownloadUrl}
            onChange={(e) => setCustomDownloadUrl(e.target.value)}
          />
          {usingCustomUrl && (
            <div className="text-[10px] text-[#c084fc] mt-1">
              Custom URL mode: ContentDB validation is skipped. Display name and description are required, and the slug above is used only as the game identifier.
            </div>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={loading || !cdbPackage.trim()}
          className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed self-end"
        >
          {loading ? "Validating..." : "Add game"}
        </button>
      </div>

      {error && (
        <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-3">
          {error}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="bg-[#2d1a0a] border border-[#f9731630] rounded-lg px-3 py-2 text-[11px] text-[#f97316] mb-3">
          <div className="font-medium mb-1">Content warnings on this package:</div>
          <div>{warnings.join(", ")}</div>
        </div>
      )}

      {versionWarning && (
        <div className="bg-[#1a0a2a] border border-[#a855f733] rounded-lg px-3 py-2 text-[11px] text-[#c084fc] mb-3">
          <div className="font-medium mb-0.5">Version compatibility warning</div>
          <div>{versionWarning}</div>
        </div>
      )}

      {success && (
        <div className="bg-[#0a1a0a] border border-[#22c55e33] rounded-lg px-3 py-2 text-[11px] text-[#22c55e] mb-3">
          {success}
        </div>
      )}

      {/* Game list */}
      {games.length === 0 ? (
        <div className="text-center text-[11px] text-[#6a6780] py-4">
          No approved games yet. Add one above.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {games.map((game) => (
            <div
              key={game.id}
              className="flex items-center gap-3 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2"
            >
              {game.thumbnailUrl && (
                <img
                  src={game.thumbnailUrl}
                  alt={game.displayName}
                  className="w-12 h-8 object-cover rounded flex-shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-[12px] text-[#e8e6f0] font-medium truncate flex items-center gap-1.5">
                  {game.displayName}
                  {game.customDownloadUrl && (
                    <span className="text-[9px] text-[#c084fc] border border-[#a855f733] rounded px-1 py-0.5 flex-shrink-0">
                      custom zip
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[#6a6780] font-mono">{game.cdbPackage}</div>
                {game.contentWarnings.length > 0 && (
                  <div className="text-[10px] text-[#f97316] mt-0.5">
                    Warnings: {game.contentWarnings.join(", ")}
                  </div>
                )}
              </div>
              <div className="text-[10px] text-[#6a6780] flex-shrink-0">#{game.sortOrder}</div>
              <button
                onClick={() => handleRemove(game.id)}
                className="text-[10px] text-[#e24b4a] hover:text-[#ff6b6b] flex-shrink-0 px-2 py-1 rounded border border-[#e24b4a33] hover:border-[#e24b4a66]"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
