"use client";

import { useState } from "react";

export function FollowButton({
  followingId,
  initialFollowing,
}: {
  followingId: string;
  initialFollowing: boolean;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);

    const res = await fetch("/api/users/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followingId }),
    });

    const data = await res.json();

    if (res.ok) {
      setFollowing(data.following);
    }

    setLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40 transition-colors ${
        following
          ? "bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e24b4a] hover:border-[#e24b4a55]"
          : "bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0]"
      }`}
    >
      {loading ? "..." : following ? "Following" : "Follow"}
    </button>
  );
}
