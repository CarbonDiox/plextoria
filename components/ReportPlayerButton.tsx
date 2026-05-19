"use client";

import { useState } from "react";

const REASONS = [
  { value: "HARASSMENT", label: "Harassment" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
  { value: "INAPPROPRIATE_USERNAME", label: "Inappropriate username" },
  { value: "CHEATING", label: "Cheating" },
  { value: "SPAM", label: "Spam" },
  { value: "OTHER", label: "Other" },
];

export function ReportPlayerButton({ reportedUserId }: { reportedUserId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!reason) return;
    setStatus("loading");
    setError("");

    const res = await fetch("/api/reports/player", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportedUserId, reason, details: details || null }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }

    setStatus("success");
  };

  const handleClose = () => {
    setOpen(false);
    setReason("");
    setDetails("");
    setStatus("idle");
    setError("");
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1.5 rounded-lg hover:text-[#e8e6f0] transition-colors"
      >
        Report
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-5 flex flex-col gap-4 max-w-sm w-full">
            {status === "success" ? (
              <>
                <div className="text-[14px] font-medium text-[#e8e6f0]">Report submitted</div>
                <p className="text-[12px] text-[#9490b0] leading-relaxed">
                  Thanks for letting us know. Our moderation team will review your report and you'll receive a notification once it's been actioned.
                </p>
                <button
                  onClick={handleClose}
                  className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg self-start"
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <div className="text-[14px] font-medium text-[#e8e6f0]">Report player</div>
                  <button
                    onClick={handleClose}
                    className="text-[#6a6780] hover:text-[#e8e6f0] transition-colors text-[12px]"
                  >
                    ✕
                  </button>
                </div>

                <div>
                  <label className="text-[10px] text-[#9490b0] block mb-2">Reason</label>
                  <div className="flex flex-wrap gap-1">
                    {REASONS.map(r => (
                      <button
                        key={r.value}
                        onClick={() => setReason(r.value)}
                        className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                          reason === r.value
                            ? "bg-[#e24b4a] text-white"
                            : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] hover:text-[#e8e6f0]"
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-[#9490b0] block mb-1">
                    Additional details <span className="text-[#6a6780]">(optional)</span>
                  </label>
                  <textarea
                    value={details}
                    onChange={e => setDetails(e.target.value)}
                    placeholder="Describe what happened..."
                    rows={3}
                    className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none resize-none"
                  />
                </div>

                {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}

                <div className="flex gap-2">
                  <button
                    onClick={handleSubmit}
                    disabled={!reason || status === "loading"}
                    className="bg-[#e24b4a] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40 flex-1"
                  >
                    {status === "loading" ? "Submitting..." : "Submit report"}
                  </button>
                  <button
                    onClick={handleClose}
                    className="bg-[#2d2b3e] text-[#e8e6f0] text-[12px] font-medium px-4 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
