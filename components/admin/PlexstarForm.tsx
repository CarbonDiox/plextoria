"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = { id: string; username: string; plexstarBalance: number };
type Operation = "ADD" | "SET" | "REMOVE";

export function PlexstarForm({ users }: { users: User[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [operation, setOperation] = useState<Operation>("ADD");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [newBalance, setNewBalance] = useState<number | null>(null);

  const filtered = search.length > 0
    ? users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()))
    : [];

  const handleSelect = (user: User) => {
    setSelectedUser(user);
    setSearch("");
    setNewBalance(null);
    setStatus("idle");
    setError("");
  };

  const handleSubmit = async () => {
    if (!selectedUser || !amount || isNaN(parseInt(amount)) || parseInt(amount) <= 0) return;
    setStatus("loading");
    setError("");
    const res = await fetch("/api/admin/plexstars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: selectedUser.id,
        operation,
        amount: parseInt(amount),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }
    setStatus("success");
    setNewBalance(data.newBalance);
    setAmount("");
    setTimeout(() => setStatus("idle"), 4000);
    router.refresh();
  };

  const operationLabel = {
    ADD: "Add to balance",
    SET: "Set balance",
    REMOVE: "Remove from balance",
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
                  className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[#2d2b3e] transition-colors"
                >
                  <span className="text-[12px] text-[#e8e6f0]">{user.username}</span>
                  <span className="text-[10px] text-[#9490b0]">✦ {user.plexstarBalance.toLocaleString()}</span>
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
        <div className="flex items-center justify-between bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2">
          <div>
            <div className="text-[12px] font-medium text-[#e8e6f0]">{selectedUser.username}</div>
            <div className="text-[10px] text-[#9490b0] mt-0.5">
              Current balance: ✦ {(newBalance ?? selectedUser.plexstarBalance).toLocaleString()}
            </div>
          </div>
          <button
            onClick={() => { setSelectedUser(null); setStatus("idle"); setError(""); setNewBalance(null); }}
            className="text-[10px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors"
          >
            Change
          </button>
        </div>
      )}

      {/* Operation toggle */}
      <div>
        <label className="text-[10px] text-[#9490b0] block mb-1">Operation</label>
        <div className="flex gap-1">
          {(["ADD", "SET", "REMOVE"] as Operation[]).map(op => (
            <button
              key={op}
              onClick={() => setOperation(op)}
              className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                operation === op
                  ? op === "REMOVE"
                    ? "bg-[#e24b4a] text-white"
                    : "bg-[#f97316] text-white"
                  : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0]"
              }`}
            >
              {operationLabel[op]}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <label className="text-[10px] text-[#9490b0] block mb-1">Amount (✦)</label>
        <input
          type="number"
          min="1"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="0"
          className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
        />
      </div>

      {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}

      {status === "success" && newBalance !== null && (
        <div className="text-[11px] text-[#22c55e]">
          ✓ Done - new balance: ✦ {newBalance.toLocaleString()}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!selectedUser || !amount || parseInt(amount) <= 0 || status === "loading"}
        className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 self-start"
      >
        {status === "loading" ? "Saving..." : "Confirm"}
      </button>
    </div>
  );
}
