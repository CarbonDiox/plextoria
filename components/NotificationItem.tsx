"use client";

import { useState } from "react";
import Link from "next/link";

type Notification = {
  id: string;
  type: string;
  isRead: boolean;
  createdAt: Date;
  sender: { id: string; username: string; skinData: unknown } | null;
  requestStatus: string | null;
  payload: unknown;
};

export function NotificationItem({ notification: n }: { notification: Notification }) {
  const payload = n.payload as any;
  const [status, setStatus] = useState(n.requestStatus);
  const [loading, setLoading] = useState(false);

  const respond = async (action: "accept" | "decline") => {
    setLoading(true);
    const res = await fetch("/api/friends/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: payload.requestId, action }),
    });
    if (res.ok) {
      setStatus(action === "accept" ? "ACCEPTED" : "DECLINED");
    }
    setLoading(false);
  };

  if (n.type === "FRIEND_REQUEST") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#f9731655]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] flex items-center justify-center flex-shrink-0">
            {n.sender && (
              <img
                src={`/api/skins/${n.sender.id}?view=head`}
                alt={n.sender.username}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              <Link href={`/users/${n.sender?.username}`} className="font-medium hover:text-[#f97316] transition-colors">
                {n.sender?.username}
              </Link>{" "}
              sent you a friend request.
            </div>
            <div className="text-[10px] text-[#9490b0] mb-3">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
            {status === "PENDING" && (
              <div className="flex gap-2">
                <button onClick={() => respond("accept")} disabled={loading} className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-40">Accept</button>
                <button onClick={() => respond("decline")} disabled={loading} className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1.5 rounded-lg disabled:opacity-40">Decline</button>
              </div>
            )}
            {status === "ACCEPTED" && <div className="text-[11px] text-[#22c55e]">✓ Friend request accepted</div>}
            {status === "DECLINED" && <div className="text-[11px] text-[#9490b0]">Request declined</div>}
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "GAME_APPROVED") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#22c55e55]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#22c55e22] border border-[#22c55e44] flex items-center justify-center text-[18px] flex-shrink-0">🌍</div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Your world{" "}
              <Link href={`/worlds/${payload.gameId}`} className="font-medium text-[#22c55e] hover:underline">
                {payload.gameTitle}
              </Link>{" "}
              has been approved and is now live.
            </div>
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "GAME_REJECTED") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#e24b4a55]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#e24b4a22] border border-[#e24b4a44] flex items-center justify-center text-[18px] flex-shrink-0">🌍</div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Your world <span className="font-medium text-[#e24b4a]">{payload.gameTitle}</span> was not approved.
            </div>
            {payload.reason && (
              <div className="text-[10px] text-[#9490b0] mb-1 italic">Reason: {payload.reason}</div>
            )}
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "GAME_SUSPENDED") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#f9731655]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#f9731622] border border-[#f9731644] flex items-center justify-center text-[18px] flex-shrink-0">🌍</div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Your world <span className="font-medium text-[#f97316]">{payload.gameTitle}</span> has been suspended.
            </div>
            {payload.reason && (
              <div className="text-[10px] text-[#9490b0] mb-1 italic">Reason: {payload.reason}</div>
            )}
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "GAME_RESTORED") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#22c55e55]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#22c55e22] border border-[#22c55e44] flex items-center justify-center text-[18px] flex-shrink-0">🌍</div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Your world{" "}
              <Link href={`/worlds/${payload.gameId}`} className="font-medium text-[#22c55e] hover:underline">
                {payload.gameTitle}
              </Link>{" "}
              has been restored and is live again.
            </div>
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "REPORT_RESOLVED") {
    const approved = payload.action === "APPROVED";
    const isGame = payload.reportType === "GAME";
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : approved ? "border-[#22c55e55]" : "border-[#e24b4a55]"}`}>
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-[18px] flex-shrink-0 border ${
              approved
                ? "bg-[#22c55e22] border-[#22c55e44]"
                : "bg-[#e24b4a22] border-[#e24b4a44]"
            }`}
          >
            {isGame ? "🌍" : "🚩"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Your report against{" "}
              <span className="font-medium" style={{ color: approved ? "#22c55e" : "#e24b4a" }}>
                {payload.subjectName}
              </span>{" "}
              has been{" "}
              <span className="font-medium" style={{ color: approved ? "#22c55e" : "#e24b4a" }}>
                {approved ? "approved" : "denied"}
              </span>.
            </div>
            {payload.response && (
              <div className="text-[11px] text-[#9490b0] mb-1 italic">
                "{payload.response}"
              </div>
            )}
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (n.type === "SUPPORT_REPLY") {
    return (
      <div className={`bg-[#16151f] border rounded-xl p-4 ${n.isRead ? "border-[#2d2b3e]" : "border-[#f9731655]"}`}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#f9731622] border border-[#f9731644] flex items-center justify-center text-[18px] flex-shrink-0">🎫</div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] text-[#e8e6f0] mb-1">
              Staff replied to your support ticket{" "}
              <Link href={`/support/tickets/${payload.ticketId}`} className="font-medium text-[#f97316] hover:underline">
                {payload.subject}
              </Link>.
            </div>
            {payload.body && (
              <div className="text-[11px] text-[#9490b0] mb-1 italic">
                "{payload.body}"
              </div>
            )}
            <div className="text-[10px] text-[#9490b0]">
              {new Date(n.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
      <div className="text-[12px] text-[#e8e6f0]">{n.type}</div>
      <div className="text-[10px] text-[#9490b0] mt-1">{new Date(n.createdAt).toLocaleDateString()}</div>
    </div>
  );
}