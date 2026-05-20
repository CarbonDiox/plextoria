"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface BanOverlayProps {
  banReason?: string | null;
  bannedAt?: string | null;
  bannedUntil?: string | null;
}

export function BanOverlay({ banReason, bannedAt, bannedUntil }: BanOverlayProps) {
  const pathname = usePathname();

  if (pathname.startsWith("/support")) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm px-4">
      <div className="bg-[#16151f] border border-[#e24b4a44] rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
        <div className="text-4xl mb-4">🚫</div>
        <h1 className="text-[18px] font-semibold text-[#e24b4a] mb-2">
          You have been banned
        </h1>
        <p className="text-[12px] text-[#9490b0] mb-6 leading-relaxed">
          Your account has been suspended from Plextoria.
        </p>

        <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-xl p-4 text-left flex flex-col gap-3 mb-6">
          {banReason && (
            <div>
              <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Reason</div>
              <div className="text-[13px] text-[#e8e6f0]">{banReason}</div>
            </div>
          )}
          {bannedAt && (
            <div>
              <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Banned on</div>
              <div className="text-[13px] text-[#e8e6f0]">
                {new Date(bannedAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            </div>
          )}
          <div>
            <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Duration</div>
            <div className="text-[13px] text-[#e8e6f0]">
              {bannedUntil
                ? `Until ${new Date(bannedUntil).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}`
                : "Permanent"}
            </div>
          </div>
        </div>

        <p className="text-[11px] text-[#6a6780] mb-4">
          If you believe this is a mistake, please contact support.
        </p>
        <div className="flex flex-col gap-2">
          <Link
            href="/support"
            className="inline-block bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-md"
          >
            Submit a support ticket
          </Link>
          <Link
            href="/support/tickets"
            className="inline-block bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[12px] font-medium px-4 py-2 rounded-md"
          >
            View my tickets
          </Link>
        </div>
      </div>
    </div>
  );
}