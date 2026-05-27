"use client";

import { useState, useRef } from "react";

type Mod = {
  id: string;
  name: string;
  displayName: string;
  fileSize: number;
  isEnabled: boolean;
  uploadedAt: string;
};

type Props = {
  gameId: string;
  initialMods: Mod[];
  modLimit: number;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MAX_TOTAL = 5 * 1024 * 1024;

export function WorldModsManager({ gameId, initialMods, modLimit }: Props) {
  const [mods, setMods] = useState<Mod[]>(initialMods);
  const [displayName, setDisplayName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalSize = mods.reduce((sum, m) => sum + m.fileSize, 0);
  const storagePercent = Math.min((totalSize / MAX_TOTAL) * 100, 100);
  const atLimit = modLimit !== -1 && mods.length >= modLimit;

  async function handleUpload() {
    if (!file || !displayName.trim()) {
      setError("Please provide a display name and select a .zip file.");
      return;
    }
    setError(null);
    setSuccess(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("displayName", displayName.trim());

      const res = await fetch(`/api/worlds/${gameId}/mods`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }

      setMods((prev) => [data.mod, ...prev]);
      setDisplayName("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccess(`"${data.mod.displayName}" uploaded successfully.`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleToggle(modId: string, isEnabled: boolean) {
    setError(null);
    try {
      const res = await fetch(`/api/worlds/${gameId}/mods/${modId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isEnabled }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to update mod.");
        return;
      }

      setMods((prev) =>
        prev.map((m) => (m.id === modId ? { ...m, isEnabled: data.mod.isEnabled } : m))
      );
    } catch {
      setError("Something went wrong.");
    }
  }

  async function handleDelete(modId: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/worlds/${gameId}/mods/${modId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to delete mod.");
        return;
      }

      setMods((prev) => prev.filter((m) => m.id !== modId));
      setSuccess(`"${name}" deleted.`);
    } catch {
      setError("Something went wrong.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Storage + limit summary */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">
            Storage
          </div>
          <div className="text-[11px] text-[#9490b0]">
            {formatBytes(totalSize)} / 5 MB
          </div>
        </div>
        <div className="h-1.5 bg-[#2d2b3e] rounded-full overflow-hidden mb-3">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${storagePercent}%`,
              background: storagePercent > 85 ? "#e24b4a" : "#f97316",
            }}
          />
        </div>
        <div className="text-[11px] text-[#9490b0]">
          {mods.length} / {modLimit === -1 ? "unlimited" : modLimit} mod
          {modLimit !== 1 ? "s" : ""} used
          {atLimit && modLimit !== -1 && (
            <span className="ml-2 text-[#e24b4a]">
              Limit reached. Upgrade your plan to add more.
            </span>
          )}
        </div>
      </div>

      {/* Upload form */}
      {!atLimit && (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
            Upload mod
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={100}
              className="bg-[#1e1c2a] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] placeholder-[#6a6780] focus:outline-none focus:border-[#f97316] transition-colors"
            />
            <div className="flex items-center gap-2">
              <label className="flex-1 bg-[#1e1c2a] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#9490b0] cursor-pointer hover:border-[#f97316] transition-colors truncate">
                {file ? file.name : "Choose .zip file (max 500 KB)"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              <button
                onClick={handleUpload}
                disabled={uploading || !file || !displayName.trim()}
                className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#ea6c10] transition-colors flex-shrink-0"
              >
                {uploading ? "Uploading..." : "Upload"}
              </button>
            </div>
            <div className="text-[10px] text-[#6a6780]">
              Allowed files: .lua, .png, .ogg, .wav, mod.conf, depends.txt. Must include mod.conf.
            </div>
          </div>
        </div>
      )}

      {/* Feedback */}
      {error && (
        <div className="bg-[#200e0e] border border-[#e24b4a28] rounded-lg px-3 py-2 text-[12px] text-[#e24b4a]">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-[#0a1a0a] border border-[#3b6d1128] rounded-lg px-3 py-2 text-[12px] text-[#639922]">
          {success}
        </div>
      )}

      {/* Mod list */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Installed mods ({mods.length})
        </div>
        {mods.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">
            No mods installed. Upload a .zip to get started.
          </div>
        ) : (
          <div className="flex flex-col gap-0">
            {mods.map((mod) => (
              <div
                key={mod.id}
                className="flex items-center gap-3 py-3 border-b border-[#2d2b3e] last:border-b-0"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-medium text-[#e8e6f0] truncate">
                    {mod.displayName}
                  </div>
                  <div className="text-[10px] text-[#6a6780] mt-0.5">
                    {mod.name} &middot; {formatBytes(mod.fileSize)} &middot; uploaded{" "}
                    {new Date(mod.uploadedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleToggle(mod.id, !mod.isEnabled)}
                    className={`text-[10px] px-2.5 py-1 rounded-md border transition-colors ${
                      mod.isEnabled
                        ? "bg-[#0a1a0a] text-[#639922] border-[#3b6d1128] hover:bg-[#0e200e]"
                        : "bg-[#1e1c2a] text-[#6a6780] border-[#2d2b3e] hover:border-[#f97316] hover:text-[#f97316]"
                    }`}
                  >
                    {mod.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                  <button
                    onClick={() => handleDelete(mod.id, mod.displayName)}
                    className="text-[10px] text-[#6a6780] hover:text-[#e24b4a] transition-colors px-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="text-[10px] text-[#6a6780] px-1">
        Mods are deployed automatically the next time your world starts or restarts.
        Disabling a mod removes it from the next deployment without deleting it.
      </div>
    </div>
  );
}
