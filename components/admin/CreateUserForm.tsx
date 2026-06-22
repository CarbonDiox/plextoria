"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

type TestUser = { id: string; username: string };

export function CreateUserForm({ testUsers }: { testUsers: TestUser[] }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleCreate() {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create user.");
        return;
      }
      setNotice(`Created ${data.user.username}. Refresh to see it in the list.`);
      setUsername("");
      setEmail("");
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function handleImpersonate(targetUserId: string) {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to start impersonation.");
        setBusy(false);
        return;
      }
      // Mint a session as the target; land on the homepage as them.
      await signIn("impersonate", { token: data.token, callbackUrl: "/" });
    } catch {
      setError("Network error.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
        <div className="flex flex-col gap-3">
          <div>
            <label className="block text-[10px] text-[#6a6780] uppercase tracking-widest mb-1.5">
              Username
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="TestAccount1"
              maxLength={32}
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder:text-[#4a4860] focus:outline-none focus:border-[#f97316]"
            />
          </div>
          <div>
            <label className="block text-[10px] text-[#6a6780] uppercase tracking-widest mb-1.5">
              Email (optional)
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="auto-generated if blank"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder:text-[#4a4860] focus:outline-none focus:border-[#f97316]"
            />
          </div>
          {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}
          {notice && <div className="text-[11px] text-[#639922]">{notice}</div>}
          <button
            onClick={handleCreate}
            disabled={busy || username.length < 3}
            className="bg-[#f97316] text-[#0d0d12] text-[12px] font-medium rounded-lg px-4 py-2 disabled:opacity-40 hover:bg-[#fb8a3c] transition-colors"
          >
            {busy ? "Working..." : "Create test user"}
          </button>
        </div>
      </div>

      {testUsers.length > 0 && (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-3">
            Test accounts (no Discord)
          </div>
          <div className="flex flex-col gap-2">
            {testUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between gap-3 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2"
              >
                <span className="text-[13px] text-[#e8e6f0]">{u.username}</span>
                <button
                  onClick={() => handleImpersonate(u.id)}
                  disabled={busy}
                  className="text-[11px] text-[#f97316] border border-[#f9731633] rounded px-3 py-1 disabled:opacity-40 hover:bg-[#f9731611] transition-colors"
                >
                  Impersonate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
