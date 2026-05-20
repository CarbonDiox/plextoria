"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";

const CATEGORIES = [
  { value: "ACCOUNT", label: "Account Issue" },
  { value: "BAN_APPEAL", label: "Ban Appeal" },
  { value: "BUG_REPORT", label: "Bug Report" },
  { value: "OTHER", label: "Other" },
];

export default function SupportPage() {
  const { data: session, status } = useSession();

  const [category, setCategory] = useState("ACCOUNT");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (status === "unauthenticated") {
      signIn("discord");
      return;
    }

    if (!subject.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/support/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, subject: subject.trim(), message: message.trim() }),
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

  return (
    <div className="max-w-xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">Contact Support</h1>
      <p className="text-[13px] text-[#9490b0] mb-8">
        Have an issue with your account or found a bug? We're here to help.
      </p>

      {done ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-2xl p-8 text-center">
          <div className="text-4xl mb-4">✅</div>
          <h2 className="text-[16px] font-semibold text-[#e8e6f0] mb-2">Ticket submitted</h2>
          <p className="text-[13px] text-[#9490b0]">
            We'll review your request and reply via notification as soon as possible.
          </p>
        </div>
      ) : (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-2xl p-6 flex flex-col gap-4">
          <div>
            <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] outline-none focus:border-[#f97316]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={100}
              placeholder="Brief summary of your issue"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316]"
            />
          </div>

          <div>
            <label className="text-[11px] text-[#6a6780] uppercase tracking-widest mb-2 block">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Describe your issue in detail"
              className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[13px] text-[#e8e6f0] placeholder-[#6a6780] outline-none focus:border-[#f97316] resize-none"
            />
          </div>

          {error && (
            <p className="text-[12px] text-[#e24b4a]">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#f97316] text-white text-[13px] font-medium px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {status === "unauthenticated"
              ? "Sign in to submit"
              : submitting
              ? "Submitting..."
              : "Submit ticket"}
          </button>

          <p className="text-[11px] text-[#6a6780] text-center">
            Support tickets are reviewed by Plextoria staff only.
          </p>
        </div>
      )}
    </div>
  );
}
