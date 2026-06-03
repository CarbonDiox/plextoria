import React from "react";

type CalloutType = "info" | "warning" | "danger" | "tip";

interface CalloutProps {
  type?: CalloutType;
  children: React.ReactNode;
}

const styles: Record<CalloutType, { border: string; bg: string; icon: string; label: string }> = {
  info: {
    border: "border-blue-500",
    bg: "bg-blue-500/10",
    icon: "ℹ️",
    label: "Info",
  },
  tip: {
    border: "border-green-500",
    bg: "bg-green-500/10",
    icon: "💡",
    label: "Tip",
  },
  warning: {
    border: "border-yellow-500",
    bg: "bg-yellow-500/10",
    icon: "⚠️",
    label: "Warning",
  },
  danger: {
    border: "border-red-500",
    bg: "bg-red-500/10",
    icon: "🚨",
    label: "Danger",
  },
};

export default function Callout({ type = "info", children }: CalloutProps) {
  const s = styles[type];
  return (
    <div className={`border-l-4 ${s.border} ${s.bg} rounded-r-lg px-4 py-3 my-4`}>
      <div className="flex items-center gap-2 mb-1">
        <span>{s.icon}</span>
        <span className="text-sm font-semibold text-[#e8e6f0]">{s.label}</span>
      </div>
      <div className="text-[#9490b0] text-sm leading-6">{children}</div>
    </div>
  );
}
