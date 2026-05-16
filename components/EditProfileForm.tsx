"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  username: string;
  bio: string | null;
  location: string | null;
};

export function EditProfileForm({ user }: { user: User }) {
  const router = useRouter();
  const [form, setForm] = useState({
    bio: user.bio ?? "",
    location: user.location ?? "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/profile/edit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setLoading(false);
      return;
    }

    router.push("/profile");
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
        <div className="flex flex-col gap-4">

          {/* Username — read only */}
          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">
              Username <span className="text-[#6a6780]">(cannot be changed)</span>
            </label>
            <div className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#6a6780]">
              {user.username}
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">
              Bio <span className="text-[#6a6780]">(optional)</span>
            </label>
            <textarea
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688] resize-none h-24 font-sans"
              placeholder="Tell the community a bit about yourself..."
              value={form.bio}
              maxLength={200}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
            <div className="text-[10px] text-[#6a6780] mt-1 text-right">
              {form.bio.length}/200
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="text-[11px] text-[#9490b0] block mb-1.5">
              Location <span className="text-[#6a6780]">(optional)</span>
            </label>
            <input
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none focus:border-[#f9731688]"
              placeholder="e.g. Florida, US"
              value={form.location}
              maxLength={100}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a]">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => router.push("/profile")}
          className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-4 py-2 rounded-lg"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 flex-1"
        >
          {loading ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
