"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = { id: string; username: string };

const PRESET_REASONS = [
  "Harassment",
  "Hate speech",
  "Inappropriate username",
  "Exploiting / cheating",
  "Spam",
  "Inappropriate content",
  "Threatening behaviour",
  "Custom",
];

const PRESET_DURATIONS = [1, 2, 3, 5, 7];

export function BanForm({ users, isSuperMod }: { users: User[]; isSuperMod: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [customReason, setCustomReason] = useState("");
  const [durationDays, setDurationDays] = useState<number | null>(1);
  const [customDuration, setCustomDuration] = useState("");
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const filtered = search.length > 0
    ? users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
    : [];

  const handleSelect = (user: User) => {
    setSelectedUser(user);
    setSearch("");
    setStatus("idle");
    setError("");
  };

  const handlePresetDuration = (days: number) => {
    setDurationDays(days);
    setUseCustomDuration(false);
    setCustomDuration("");
  };

  const handlePermanent = () => {
    setDurationDays(null);
    setUseCustomDuration(false);
    setCustomDuration("");
  };

  const handleCustomDuration = () => {
    setUseCustomDuration(true);
    setDurationDays(null);
  };

  const finalDuration = useCustomDuration
    ? (customDuration !== "" ? parseInt(customDuration) : null)
    : durationDays;

  const finalReason = selectedReason === "Custom" ? customReason : selectedReason;

  const isDisabled =
    !selectedUser ||
    !finalReason.trim() ||
    status === "loading" ||
    (useCustomDuration && (
      customDuration === "" ||
      isNaN(parseInt(customDuration)) ||
      parseInt(customDuration) < 1 ||
      parseInt(customDuration) > 7
    ));

  const handleSubmit = async () => {
    if (!selectedUser || !finalReason.trim()) return;
    setStatus("loading");
    setError("");

    const res = await fetch("/api/mod/ban", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: selectedUser.id,
        reason: finalReason.trim(),
        durationDays: finalDuration,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }

    setStatus("success");
    setSelectedUser(null);
    setSelectedReason("");
    setCustomReason("");
    setDurationDays(1);
    setCustomDuration("");
    setUseCustomDuration(false);
    setTimeout(() => setStatus("idle"), 3000);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-3">
      {/* User search */}
      {!selectedUser ? (
        <div className="relative">
          <label className="text-[10px] text-[#9490b0] block mb-1">Search user</label>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Username..."
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
          />
          {filtered.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg overflow-hidden z-10 max-h-48 overflow-y-auto">
              {filtered.map(user => (
                <button
                  key={user.id}
                  onClick={() => handleSelect(user)}
                  className="w-full px-3 py-2 text-left text-[12px] text-[#e8e6f0] hover:bg-[#2d2b3e] transition-colors"
                >
                  {user.username}
                </button>
              ))}
            </div>
          )}
          {search.length > 0 && filtered.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#6a6780] z-10">
              No users found.
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between bg-[#0d0d12] border border-[#e24b4a44] rounded-lg px-3 py-2">
          <div className="text-[12px] font-medium text-[#e24b4a]">{selectedUser.username}</div>
          <button
            onClick={() => { setSelectedUser(null); setStatus("idle"); setError(""); }}
            className="text-[10px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors"
          >
            Change
          </button>
        </div>
      )}

      {/* Reason presets */}
      <div>
        <label className="text-[10px] text-[#9490b0] block mb-1">Reason</label>
        <div className="flex flex-wrap gap-1">
          {PRESET_REASONS.map(reason => (
            <button
              key={reason}
              onClick={() => setSelectedReason(reason)}
              className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                selectedReason === reason
                  ? "bg-[#e24b4a] text-white"
                  : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e8e6f0]"
              }`}
            >
              {reason}
            </button>
          ))}
        </div>
      </div>

      {/* Custom reason input */}
      {selectedReason === "Custom" && (
        <div>
          <label className="text-[10px] text-[#9490b0] block mb-1">Custom reason</label>
          <input
            value={customReason}
            onChange={e => setCustomReason(e.target.value)}
            placeholder="Describe the reason..."
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
          />
        </div>
      )}

      {/* Duration */}
      <div>
        <label className="text-[10px] text-[#9490b0] block mb-1">Duration</label>
        <div className="flex flex-wrap gap-1 items-center">
          {PRESET_DURATIONS.map(days => (
            <button
              key={days}
              onClick={() => handlePresetDuration(days)}
              className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                !useCustomDuration && durationDays === days
                  ? "bg-[#f97316] text-white"
                  : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e8e6f0]"
              }`}
            >
              {days}d
            </button>
          ))}

          {/* Custom duration */}
          <button
            onClick={handleCustomDuration}
            className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
              useCustomDuration
                ? "bg-[#f97316] text-white"
                : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e8e6f0]"
            }`}
          >
            Custom
          </button>

          {isSuperMod && (
            <button
              onClick={handlePermanent}
              className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                !useCustomDuration && durationDays === null
                  ? "bg-[#e24b4a] text-white"
                  : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e8e6f0]"
              }`}
            >
              Permanent
            </button>
          )}
        </div>

        {useCustomDuration && (
          <div className="mt-2">
            <input
              type="number"
              min="1"
              max="7"
              value={customDuration}
              onChange={e => setCustomDuration(e.target.value)}
              placeholder="Days (1–7)"
              className="w-32 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
            />
            {customDuration !== "" && (parseInt(customDuration) < 1 || parseInt(customDuration) > 7) && (
              <div className="text-[11px] text-[#e24b4a] mt-1">Must be between 1 and 7 days.</div>
            )}
          </div>
        )}
      </div>

      {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}
      {status === "success" && (
        <div className="text-[11px] text-[#22c55e]">✓ User banned successfully.</div>
      )}

      <button
        onClick={handleSubmit}
        disabled={isDisabled}
        className="bg-[#e24b4a] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 self-start"
      >
        {status === "loading" ? "Banning..." : "Issue ban"}
      </button>
    </div>
  );
}