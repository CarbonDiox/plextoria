"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim()) return;

    if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
      setError("Username must be 3–32 characters and only contain letters, numbers, and underscores.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await fetch("/api/setup/username", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-[22px] font-medium text-[#f97316] mb-2">
            Plextoria
          </div>
          <h1 className="text-[18px] font-medium text-[#e8e6f0] mb-2">
            Choose your username
          </h1>
          <p className="text-[12px] text-[#9490b0] leading-relaxed">
            This is how other players will see you. You can&apos;t change it later, so choose carefully.
          </p>
        </div>

        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <label className="text-[11px] text-[#9490b0] block mb-1.5">
            Username
          </label>
          <input
            className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] outline-none focus:border-[#f9731688] mb-1"
            placeholder="e.g. CoolVoxelBuilder"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            maxLength={32}
            autoFocus
          />
          <div className="text-[10px] text-[#6a6780] mb-4">
            Letters, numbers, and underscores only. 3–32 characters.
          </div>

          {error && (
            <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-4">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading || username.length < 3}
            className="w-full bg-[#f97316] text-white text-[13px] font-medium py-2.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? "Saving..." : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
