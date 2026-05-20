"use client";

import { useState, useEffect } from "react";

const CATEGORY_LABELS: Record<string, string> = {
  ACCOUNT: "Account Issue",
  BAN_APPEAL: "Ban Appeal",
  BUG_REPORT: "Bug Report",
  OTHER: "Other",
};

interface SupportMessage {
  id: string;
  body: string;
  senderIsStaff: boolean;
  createdAt: Date;
  sender: { id: string; username: string };
}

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

function TicketThread({ ticket, adminId, onClose }: { ticket: Ticket; adminId: string; onClose: (id: string) => void }) {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchMessages() {
    try {
      const res = await fetch(`/api/admin/support/messages?ticketId=${ticket.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMessages();
  }, [ticket.id]);

  async function handleReply() {
    if (!reply.trim()) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/support/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: ticket.id, body: reply.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
      } else {
        setReply("");
        await fetchMessages();
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleClose() {
    setError(null);
    setClosing(true);

    try {
      const res = await fetch("/api/admin/support/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: ticket.id }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Something went wrong.");
      } else {
        onClose(ticket.id);
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setClosing(false);
    }
  }

  return (
    <div className="px-4 pb-4 flex flex-col gap-4 border-t border-[#2d2b3e] pt-4">
      {/* Original message */}
      <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg p-3">
        <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">
          Original message
        </div>
        <p className="text-[13px] text-[#e8e6f0] leading-relaxed whitespace-pre-wrap">
          {ticket.message}
        </p>
      </div>

      {/* Thread */}
      {loading ? (
        <div className="text-[12px] text-[#6a6780]">Loading messages...</div>
      ) : messages.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="text-[10px] text-[#6a6780] uppercase tracking-widest">Thread</div>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg p-3 text-[13px] leading-relaxed whitespace-pre-wrap ${
                msg.senderIsStaff
                  ? "bg-[#2d1a0a] border border-[#f9731630] text-[#e8e6f0] self-end ml-8"
                  : "bg-[#0d0d12] border border-[#2d2b3e] text-[#e8e6f0] mr-8"
              }`}
            >
              <div className="text-[10px] mb-1" style={{ color: msg.senderIsStaff ? "#f97316" : "#9490b0" }}>
                {msg.sender.username} · {new Date(msg.createdAt).toLocaleDateString("en-US", {
                  month: "short", day: "numeric", year: "numeric",
                })}
              </div>
              {msg.body}
            </div>
          ))}
        </div>
      ) : null}

      {/* Reply box */}
      <div>
        <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-2">Reply</div>
        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={4}
          placeholder="Write a reply to the user..."
          className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316] resize-none"
        />
      </div>

      {error && <p className="text-[12px] text-[#e24b4a]">{error}</p>}

      <div className="flex gap-2">
        <button
          onClick={handleReply}
          disabled={submitting || !reply.trim()}
          className="bg-[#f97316] text-white text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {submitting ? "Sending..." : "Send reply"}
        </button>
        <button
          onClick={handleClose}
          disabled={closing}
          className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {closing ? "Closing..." : "Close ticket"}
        </button>
      </div>
    </div>
  );
}

export function SupportTicketList({ tickets, adminId }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(new Set());

  const visible = tickets.filter((t) => !closed.has(t.id));

  function handleClose(ticketId: string) {
    setClosed((prev) => new Set(prev).add(ticketId));
    setExpanded(null);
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
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </div>
              </div>
              <span className="text-[#6a6780] text-[12px] flex-shrink-0">
                {isOpen ? "▲" : "▼"}
              </span>
            </button>

            {isOpen && (
              <TicketThread
                ticket={ticket}
                adminId={adminId}
                onClose={handleClose}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}