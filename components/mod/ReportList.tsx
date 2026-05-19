"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Report = {
  id: string;
  type: "PLAYER" | "GAME";
  playerReason: string | null;
  gameReason: string | null;
  details: string | null;
  createdAt: string;
  reporter: { id: string; username: string };
  reportedUser: { id: string; username: string } | null;
  game: { id: string; title: string } | null;
};

const PLAYER_REASON_LABELS: Record<string, string> = {
  INAPPROPRIATE_CONTENT: "Inappropriate content",
  HARASSMENT: "Harassment",
  SPAM: "Spam",
  CHEATING: "Cheating",
  INAPPROPRIATE_USERNAME: "Inappropriate username",
  OTHER: "Other",
};

const GAME_REASON_LABELS: Record<string, string> = {
  INAPPROPRIATE_CONTENT: "Inappropriate content",
  BROKEN: "Broken / unplayable",
  MISLEADING_DESCRIPTION: "Misleading description",
  SCAM: "Scam",
  SPAM: "Spam",
  OTHER: "Other",
};

export function ReportList({ reports }: { reports: Report[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);

  const handleAction = async (reportId: string, action: "APPROVED" | "DENIED") => {
    setLoading(`${reportId}-${action}`);
    await fetch("/api/mod/reports/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportId,
        action,
        response: responses[reportId] ?? null,
      }),
    });
    setLoading(null);
    setExpanded(null);
    router.refresh();
  };

  if (reports.length === 0) {
    return (
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
        No open reports.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {reports.map((report) => {
        const isExpanded = expanded === report.id;
        const reasonLabel = report.type === "GAME"
          ? (GAME_REASON_LABELS[report.gameReason ?? ""] ?? report.gameReason)
          : (PLAYER_REASON_LABELS[report.playerReason ?? ""] ?? report.playerReason);
        const subject = report.type === "GAME"
          ? report.game?.title ?? "Unknown game"
          : report.reportedUser?.username ?? "Unknown user";

        return (
          <div key={report.id} className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden">
            <div className="p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] text-[#9490b0]">Reporter:</span>
                    <span className="text-[12px] font-medium text-[#e8e6f0]">{report.reporter.username}</span>
                    <span className="text-[11px] text-[#6a6780]">→</span>
                    <span className="text-[11px] text-[#9490b0]">
                      {report.type === "GAME" ? "Game:" : "Reported:"}
                    </span>
                    <span className="text-[12px] font-medium text-[#e24b4a]">{subject}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-[#2d2b3e] text-[#9490b0] px-2 py-0.5 rounded">
                      {reasonLabel}
                    </span>
                    <span className="text-[10px] text-[#6a6780]">
                      {new Date(report.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setExpanded(isExpanded ? null : report.id)}
                  className="text-[10px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors flex-shrink-0"
                >
                  {isExpanded ? "Collapse" : "Action"}
                </button>
              </div>

              {report.details && (
                <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#9490b0] leading-relaxed">
                  {report.details}
                </div>
              )}
            </div>

            {isExpanded && (
              <div className="px-4 pb-4 border-t border-[#2d2b3e] pt-3 flex flex-col gap-3">
                <div>
                  <label className="text-[10px] text-[#9490b0] block mb-1">
                    Response to reporter <span className="text-[#6a6780]">(optional)</span>
                  </label>
                  <input
                    value={responses[report.id] ?? ""}
                    onChange={e => setResponses(prev => ({ ...prev, [report.id]: e.target.value }))}
                    placeholder="Explain what action was taken..."
                    className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAction(report.id, "APPROVED")}
                    disabled={loading !== null}
                    className="bg-[#22c55e22] border border-[#22c55e44] text-[#22c55e] text-[11px] font-medium px-4 py-1.5 rounded-lg disabled:opacity-40 hover:bg-[#22c55e33] transition-colors"
                  >
                    {loading === `${report.id}-APPROVED` ? "Approving..." : "Approve report"}
                  </button>
                  <button
                    onClick={() => handleAction(report.id, "DENIED")}
                    disabled={loading !== null}
                    className="bg-[#e24b4a22] border border-[#e24b4a44] text-[#e24b4a] text-[11px] font-medium px-4 py-1.5 rounded-lg disabled:opacity-40 hover:bg-[#e24b4a33] transition-colors"
                  >
                    {loading === `${report.id}-DENIED` ? "Denying..." : "Deny report"}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}