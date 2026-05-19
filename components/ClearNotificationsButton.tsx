"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ClearNotificationsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClear = async () => {
    setLoading(true);
    await fetch("/api/notifications/clear", { method: "POST" });
    setLoading(false);
    router.refresh();
  };

  return (
    <button
      onClick={handleClear}
      disabled={loading}
      className="text-[11px] text-[#6a6780] hover:text-[#e24b4a] transition-colors disabled:opacity-40"
    >
      {loading ? "Clearing..." : "Clear all"}
    </button>
  );
}
