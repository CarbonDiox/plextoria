"use client";

import { useState } from "react";

const CATEGORY_LABELS: Record<string, string> = {
  ACCOUNT: "Account Issue",
  BAN_APPEAL: "Ban Appeal",
  BUG_REPORT: "Bug Report",
  OTHER: "Other",
};

interface Ticket {
  id: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  createdAt: Date;
  user: { id: string; username: string };
}

interface Props {
  tickets: Ticket[];
  adminId: string;
}

export function SupportTicketList({ tickets, adminId }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const visible = tickets.filter((t) => !closed.has(t.id));

  async function handleRespond(ticketId: string) {
    const response = responses[ticketId]?.trim();
    setError(null);
    setSubmitting(ticketId);

    try {
      const res = await fetch("/api/admin/support/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, response: response ?? null }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
      } else {
        setClosed((prev) => new Set(prev).add(ticketId));
        setExpanded(null);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(null);
    }
  }

  if (visible.length === 0) {
    return (
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
        No open support tickets.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p className="text-[12px] text-[#e24b4a]">{error}</p>
      )}
      {visible.map((ticket) => {
        const isOpen = expanded === ticket.id;
        return (
          <div
            key={ticket.id}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden"
          >
            <button
              onClick={() => setExpanded(isOpen ? null : ticket.id)}
              className="w-full text-left px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] bg-[#1a1230] text-[#9490b0] border border-[#2d2b3e] px-2 py-0.5 rounded flex-shrink-0">
                    {CATEGORY_LABELS[ticket.category] ?? ticket.category}
                  </span>
                  <span className="text-[13px] font-medium text-[#e8e6f0] truncate">
                    {ticket.subject}
                  </span>
                </div>
                <div className="text-[11px] text-[#6a6780]">
                  from {ticket.user.username} · {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
              <span className="text-[#6a6780] text-[12px] flex-shrink-0">
                {isOpen ? "▲" : "▼"}
              </span>
            </button>

            {isOpen && (
              <div className="px-4 pb-4 flex flex-col gap-4 border-t border-[#2d2b3e] pt-4">
                <div>
                  <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Message</div>
                  <p className="text-[13px] text-[#e8e6f0] leading-relaxed whitespace-pre-wrap">
                    {ticket.message}
                  </p>
                </div>

                <div>
                  <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-2">
                    Response <span className="normal-case">(optional)</span>
                  </div>
                  <textarea
                    value={responses[ticket.id] ?? ""}
                    onChange={(e) =>
                      setResponses((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                    }
                    rows={4}
                    placeholder="Leave a response for the user, or close without one."
                    className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316] resize-none"
                  />
                </div>

                <button
                  onClick={() => handleRespond(ticket.id)}
                  disabled={submitting === ticket.id}
                  className="bg-[#f97316] text-white text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50 self-start"
                >
                  {submitting === ticket.id ? "Closing..." : "Close ticket"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
