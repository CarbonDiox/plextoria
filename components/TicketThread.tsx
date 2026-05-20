"use client";

import { useState } from "react";

export function TicketThread({ ticketId }: { ticketId: string }) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReply() {
    if (!body.trim()) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/support/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, body: body.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
      } else {
        setDone(true);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 text-center">
        <p className="text-[13px] text-[#22c55e]">✓ Reply sent. We'll get back to you soon.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 flex flex-col gap-3">
      <div className="text-[10px] text-[#6a6780] uppercase tracking-widest">Reply</div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        placeholder="Add more details or reply to staff..."
        className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316] resize-none"
      />
      {error && <p className="text-[12px] text-[#e24b4a]">{error}</p>}
      <button
        onClick={handleReply}
        disabled={submitting || !body.trim()}
        className="bg-[#f97316] text-white text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50 self-start"
      >
        {submitting ? "Sending..." : "Send reply"}
      </button>
    </div>
  );
}
