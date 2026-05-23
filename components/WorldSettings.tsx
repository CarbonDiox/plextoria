"use client";

import { useState } from "react";

interface Props {
  gameId: string;
  initialCreativeMode: boolean;
  initialPvp: boolean;
  initialDamage: boolean;
  initialTimeSpeed: number;
  initialMaxUsers: number;
  disabled?: boolean;
}

function Toggle({
  label,
  description,
  value,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-[12px] font-medium text-[#e8e6f0] mb-0.5">{label}</div>
        <div className="text-[10px] text-[#9490b0]">{description}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        disabled={disabled}
        className={`relative flex-shrink-0 w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${
          value ? "bg-[#f97316]" : "bg-[#2d2b3e]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
            value ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

export function WorldSettings({
  gameId,
  initialCreativeMode,
  initialPvp,
  initialDamage,
  initialTimeSpeed,
  initialMaxUsers,
  disabled,
}: Props) {
  const [creativeMode, setCreativeMode] = useState(initialCreativeMode);
  const [pvp, setPvp] = useState(initialPvp);
  const [damage, setDamage] = useState(initialDamage);
  const [timeSpeed, setTimeSpeed] = useState(initialTimeSpeed);
  const [maxUsers, setMaxUsers] = useState(initialMaxUsers);

  const [timeSpeedInput, setTimeSpeedInput] = useState(String(initialTimeSpeed));
  const [maxUsersInput, setMaxUsersInput] = useState(String(initialMaxUsers));

  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function save(payload: Record<string, boolean | number>, key: string) {
    setLoading(key);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/creator/world/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return false;
      }
      setSuccess("Saved. Server is restarting.");
      setTimeout(() => setSuccess(null), 4000);
      return true;
    } catch {
      setError("Something went wrong.");
      return false;
    } finally {
      setLoading(null);
    }
  }

  async function handleCreativeMode(value: boolean) {
    const ok = await save({ creativeMode: value }, "creativeMode");
    if (ok) setCreativeMode(value);
  }

  async function handlePvp(value: boolean) {
    const ok = await save({ pvp: value }, "pvp");
    if (ok) setPvp(value);
  }

  async function handleDamage(value: boolean) {
    const ok = await save({ damage: value }, "damage");
    if (ok) setDamage(value);
  }

  async function handleTimeSpeed() {
    const parsed = parseInt(timeSpeedInput, 10);
    if (isNaN(parsed) || parsed < 0) {
      setError("Time speed must be a non-negative integer.");
      return;
    }
    const ok = await save({ timeSpeed: parsed }, "timeSpeed");
    if (ok) setTimeSpeed(parsed);
  }

  async function handleMaxUsers() {
    const parsed = parseInt(maxUsersInput, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 100) {
      setError("Max players must be between 1 and 100.");
      return;
    }
    const ok = await save({ maxUsers: parsed }, "maxUsers");
    if (ok) setMaxUsers(parsed);
  }

  const busy = loading !== null || disabled;

  return (
    <div className="bg-[#0f0e18] border border-[#2d2b3e] rounded-xl p-4 flex flex-col gap-4">
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">
        World settings
      </div>

      <Toggle
        label="Creative mode"
        description="Players can access all blocks and items freely."
        value={creativeMode}
        onChange={handleCreativeMode}
        disabled={busy}
      />

      <Toggle
        label="PvP"
        description="Players can damage each other."
        value={pvp}
        onChange={handlePvp}
        disabled={busy}
      />

      <Toggle
        label="Damage"
        description="Players take damage from the environment and falls."
        value={damage}
        onChange={handleDamage}
        disabled={busy}
      />

      <div className="flex flex-col gap-1.5">
        <div className="text-[12px] font-medium text-[#e8e6f0]">Time speed</div>
        <div className="text-[10px] text-[#9490b0] mb-1">
          How fast the in-game day cycle moves. Default is 72. Set to 0 to freeze time.
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            value={timeSpeedInput}
            onChange={(e) => setTimeSpeedInput(e.target.value)}
            disabled={busy}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] w-24 disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            onClick={handleTimeSpeed}
            disabled={busy || timeSpeedInput === String(timeSpeed)}
            className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            {loading === "timeSpeed" ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="text-[12px] font-medium text-[#e8e6f0]">Max players</div>
        <div className="text-[10px] text-[#9490b0] mb-1">
          Maximum number of players allowed in the world at once. Between 1 and 100.
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            max={100}
            value={maxUsersInput}
            onChange={(e) => setMaxUsersInput(e.target.value)}
            disabled={busy}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] w-24 disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            onClick={handleMaxUsers}
            disabled={busy || maxUsersInput === String(maxUsers)}
            className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40"
          >
            {loading === "maxUsers" ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {loading && loading !== "timeSpeed" && loading !== "maxUsers" && (
        <div className="text-[10px] text-[#9490b0]">Applying... server is restarting.</div>
      )}
      {error && <div className="text-[10px] text-[#e24b4a]">{error}</div>}
      {success && <div className="text-[10px] text-[#22c55e]">{success}</div>}
    </div>
  );
}
