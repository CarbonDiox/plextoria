"use client";

import { useState } from "react";

interface Props {
  message: string;
  type: "info" | "warning" | "maintenance";
}

const styles = {
  info: {
    bg: "bg-[#0c1c34]",
    border: "border-[#378add55]",
    text: "text-[#378add]",
    icon: "ℹ️",
  },
  warning: {
    bg: "bg-[#2a1a00]",
    border: "border-[#ba751755]",
    text: "text-[#f97316]",
    icon: "⚠️",
  },
  maintenance: {
    bg: "bg-[#1a0a2a]",
    border: "border-[#7f77dd55]",
    text: "text-[#7f77dd]",
    icon: "🔧",
  },
};

export function AnnouncementBanner({ message, type }: Props) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const s = styles[type] ?? styles.info;

  return (
    <div className={`w-full border-b ${s.bg} ${s.border}`}>
      <div className="max-w-3xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
        <div className={`flex items-center gap-2 text-[12px] ${s.text}`}>
          <span>{s.icon}</span>
          <span>{message}</span>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className={`flex-shrink-0 text-[16px] leading-none ${s.text} opacity-60 hover:opacity-100 transition-opacity`}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
