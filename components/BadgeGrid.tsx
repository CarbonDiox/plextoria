"use client";

import { useState } from "react";

type Badge = {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  iconType: string;
  iconImage: string | null;
};

export function BadgeGrid({ badges }: { badges: Badge[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-4 gap-3">
      {badges.map((badge) => (
        <div
          key={badge.id}
          className="text-center relative"
          onMouseEnter={() => setOpenId(badge.id)}
          onMouseLeave={() => setOpenId(null)}
          onClick={() => setOpenId(openId === badge.id ? null : badge.id)}
        >
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl mx-auto border overflow-hidden cursor-pointer"
            style={
              badge.iconType === "IMAGE"
                ? { borderColor: "#2d2b3e" }
                : { background: badge.color + "22", borderColor: badge.color + "44", color: badge.color }
            }
          >
            {badge.iconType === "IMAGE" && badge.iconImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={badge.iconImage} alt={badge.name} className="w-full h-full object-cover" />
            ) : (
              badge.icon
            )}
          </div>
          <div
            className="text-[11px] font-bold uppercase mt-2 leading-tight tracking-wide"
            style={{ color: badge.color }}
          >
            {badge.name}
          </div>

          {/* Tooltip */}
          {openId === badge.id && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 w-40 bg-[#1e1c2a] border border-[#2d2b3e] rounded-lg px-3 py-2 pointer-events-none shadow-lg">
              <div
                className="text-[11px] font-bold uppercase tracking-wide mb-1"
                style={{ color: badge.color }}
              >
                {badge.name}
              </div>
              {badge.description && (
                <div className="text-[10px] text-[#9490b0] leading-relaxed">
                  {badge.description}
                </div>
              )}
              {/* Arrow */}
              <div
                className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
                style={{
                  borderLeft: "5px solid transparent",
                  borderRight: "5px solid transparent",
                  borderTop: "5px solid #2d2b3e",
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
