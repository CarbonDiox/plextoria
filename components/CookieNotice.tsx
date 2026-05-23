"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("cookie_notice_dismissed")) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    localStorage.setItem("cookie_notice_dismissed", "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#2d2b3e] bg-[#16151f]">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-6">
        <p className="text-[11px] text-[#9490b0] leading-relaxed">
          We use cookies to keep you signed in and to make Plextoria work. By continuing to use Plextoria you agree to our{" "}
          <Link href="/legal/privacy" className="text-[#f97316] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
        <button
          onClick={dismiss}
          className="flex-shrink-0 bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
