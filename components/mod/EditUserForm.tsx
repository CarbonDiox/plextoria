"use client";

import { useState } from "react";

interface User {
  id: string;
  username: string;
}

interface Props {
  users: User[];
  isSuperMod: boolean;
}

export function EditUserForm({ users, isSuperMod }: Props) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<User | null>(null);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = search.trim().length > 0
    ? users.filter((u) => u.username.toLowerCase().includes(search.toLowerCase())).slice(0, 8)
    : [];

  function selectUser(user: User) {
    setSelected(user);
    setSearch(user.username);
    setUsername(user.username);
    setBio("");
    setLocation("");
    setSuccess(false);
    setError(null);
  }

  async function handleSubmit() {
    if (!selected) return;
    setError(null);
    setSuccess(false);
    setSubmitting(true);

    try {
      const body: Record<string, string> = { userId: selected.id };
      if (isSuperMod) body.username = username;
      body.bio = bio;
      body.location = location;

      const res = await fetch("/api/mod/user/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
          Search user
        </label>
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelected(null);
            setSuccess(false);
            setError(null);
          }}
          placeholder="Start typing a username..."
          className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316]"
        />
        {filtered.length > 0 && !selected && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-[#16151f] border border-[#2d2b3e] rounded-lg overflow-hidden z-10">
            {filtered.map((u) => (
              <button
                key={u.id}
                onClick={() => selectUser(u)}
                className="w-full text-left px-3 py-2 text-[13px] text-[#e8e6f0] hover:bg-[#1e1c2a] transition-colors"
              >
                {u.username}
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <>
          {isSuperMod && (
            <div>
              <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={32}
                className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316]"
              />
            </div>
          )}

          <div>
            <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Leave blank to clear"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316] resize-none"
            />
          </div>

          <div>
            <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={100}
              placeholder="Leave blank to clear"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316]"
            />
          </div>

          {error && <p className="text-[12px] text-[#e24b4a]">{error}</p>}
          {success && <p className="text-[12px] text-[#22c55e]">User updated successfully.</p>}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#f97316] text-white text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50 self-start"
          >
            {submitting ? "Saving..." : "Save changes"}
          </button>
        </>
      )}
    </div>
  );
}
