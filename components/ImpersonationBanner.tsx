"use client";

import { signIn } from "next-auth/react";

export function ImpersonationBanner({ username }: { username: string }) {
  return (
    <div className="bg-[#2d0a0a] border-b border-[#e24b4a33] text-[#e24b4a] text-[12px] px-4 py-2 flex items-center justify-center gap-3">
      <span>
        Viewing as <strong className="text-[#f08a89]">{username}</strong> (impersonating)
      </span>
      <button
        onClick={() => signIn("discord", { callbackUrl: "/pxcp" })}
        className="underline hover:text-[#f08a89]"
      >
        Return to admin
      </button>
    </div>
  );
}
