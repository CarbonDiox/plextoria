"use client";

import { useState } from "react";

const ALLOWED_PRIVS = ["interact", "shout", "fly", "fast", "noclip"] as const;
type Priv = (typeof ALLOWED_PRIVS)[number];

const PRIV_LABELS: Record<Priv, { label: string; description: string }> = {
  interact: { label: "Interact", description: "Place and break nodes, use items." },
  shout:    { label: "Chat", description: "Send messages in chat." },
  fly:      { label: "Fly", description: "Move freely through the air." },
  fast:     { label: "Fast", description: "Move at increased speed." },
  noclip:   { label: "Noclip", description: "Pass through solid nodes." },
};

interface Props {
  gameId: string;
  initialCreativeMode: boolean;
  initialPvp: boolean;
  initialDamage: boolean;
  initialFallDamage: boolean;
  initialTimeSpeed: number;
  initialMaxUsers: number;
  initialDefaultPrivs: string;
  initialVisitorInteract: boolean;
  initialMapgen: "FLAT" | "TERRAIN";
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

function parsePrivs(str: string): Set<Priv> {
  const set = new Set<Priv>();
  for (const p of str.split(",").map((s) => s.trim())) {
    if (ALLOWED_PRIVS.includes(p as Priv)) set.add(p as Priv);
  }
  return set;
}

function serializePrivs(set: Set<Priv>): string {
  return ALLOWED_PRIVS.filter((p) => set.has(p)).join(", ");
}

export function WorldSettings({
  gameId,
  initialCreativeMode,
  initialPvp,
  initialDamage,
  initialFallDamage,
  initialTimeSpeed,
  initialMaxUsers,
  initialDefaultPrivs,
  initialVisitorInteract,
  initialMapgen,
  disabled,
}: Props) {
  const [creativeMode, setCreativeMode] = useState(initialCreativeMode);
  const [pvp, setPvp] = useState(initialPvp);
  const [damage, setDamage] = useState(initialDamage);
  const [fallDamage, setFallDamage] = useState(initialFallDamage);
  const [timeSpeed, setTimeSpeed] = useState(initialTimeSpeed);
  const [maxUsers, setMaxUsers] = useState(initialMaxUsers);
  const [privs, setPrivs] = useState<Set<Priv>>(() => parsePrivs(initialDefaultPrivs));
  const [visitorInteract, setVisitorInteract] = useState(initialVisitorInteract);
  const [mapgen, setMapgen] = useState<"FLAT" | "TERRAIN">(initialMapgen);

  const [timeSpeedInput, setTimeSpeedInput] = useState(String(initialTimeSpeed));
  const [maxUsersInput, setMaxUsersInput] = useState(String(initialMaxUsers));

  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function save(payload: Record<string, boolean | number | string>, key: string) {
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

  async function handleFallDamage(value: boolean) {
    const ok = await save({ fallDamage: value }, "fallDamage");
    if (ok) setFallDamage(value);
  }

  async function handleVisitorInteract(value: boolean) {
    const ok = await save({ visitorInteract: value }, "visitorInteract");
    if (ok) setVisitorInteract(value);
  }

  async function handleMapgen(value: boolean) {
    const next: "FLAT" | "TERRAIN" = value ? "TERRAIN" : "FLAT";
    const ok = await save({ mapgen: next }, "mapgen");
    if (ok) setMapgen(next);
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

  async function handlePrivToggle(priv: Priv, checked: boolean) {
    if (priv === "interact") return;
    const next = new Set(privs);
    if (checked) {
      next.add(priv);
    } else {
      next.delete(priv);
    }
    next.add("interact");
    const serialized = serializePrivs(next);
    const ok = await save({ defaultPrivs: serialized }, `priv_${priv}`);
    if (ok) setPrivs(next);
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
        description="Players take damage from the environment."
        value={damage}
        onChange={handleDamage}
        disabled={busy}
      />

      <Toggle
        label="Fall damage"
        description="Players take damage when falling from height."
        value={fallDamage}
        onChange={handleFallDamage}
        disabled={busy || !damage}
      />

      <Toggle
        label="Visitor building"
        description="Allow visitors to place and break blocks. The world creator and Plextoria staff can always build regardless of this setting."
        value={visitorInteract}
        onChange={handleVisitorInteract}
        disabled={busy}
      />

{false && <div className="flex flex-col gap-2">
        <Toggle
          label="Terrain generation"
          description="Generate natural terrain, caves, and biomes. Off by default for a clean flat world."
          value={mapgen === "TERRAIN"}
          onChange={handleMapgen}
          disabled={busy}
        />
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[10px] text-[#9490b0]">
          This setting cannot be changed after your world has been created.
        </div>
      </div>}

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

      <div className="flex flex-col gap-2">
        <div className="text-[12px] font-medium text-[#e8e6f0]">Default player permissions</div>
        <div className="text-[10px] text-[#9490b0]">
          Permissions granted to players when they first join. Interact is always required.
        </div>
        <div className="flex flex-col gap-2 mt-1">
          {ALLOWED_PRIVS.map((priv) => {
            const isInteract = priv === "interact";
            const checked = isInteract || privs.has(priv);
            const saving = loading === `priv_${priv}`;
            return (
              <label
                key={priv}
                className={`flex items-start gap-3 cursor-pointer ${isInteract || busy ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={isInteract || busy}
                  onChange={(e) => handlePrivToggle(priv, e.target.checked)}
                  className="mt-0.5 accent-[#f97316]"
                />
                <div>
                  <div className="text-[12px] font-medium text-[#e8e6f0]">
                    {PRIV_LABELS[priv].label}
                    {saving && <span className="text-[#9490b0] font-normal ml-2">Saving...</span>}
                  </div>
                  <div className="text-[10px] text-[#9490b0]">{PRIV_LABELS[priv].description}</div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {loading && !loading.startsWith("priv_") && loading !== "timeSpeed" && loading !== "maxUsers" && (
        <div className="text-[10px] text-[#9490b0]">Applying... server is restarting.</div>
      )}
      {error && <div className="text-[10px] text-[#e24b4a]">{error}</div>}
      {success && <div className="text-[10px] text-[#22c55e]">{success}</div>}
    </div>
  );
}
