import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { TicketThread } from "@/components/TicketThread";

const CATEGORY_LABELS: Record<string, string> = {
  ACCOUNT: "Account Issue",
  BAN_APPEAL: "Ban Appeal",
  BUG_REPORT: "Bug Report",
  OTHER: "Other",
};

export default async function TicketPage({ params }: { params: { id: string } }) {
  const session = await auth();

  if (!session?.user?.id) redirect("/api/auth/signin");

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: params.id },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: { select: { id: true, username: true } },
        },
      },
    },
  });

  if (!ticket || ticket.userId !== session.user.id) notFound();

  return (
    <div className="max-w-xl mx-auto px-4 py-12 w-full">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[9px] bg-[#1a1230] text-[#9490b0] border border-[#2d2b3e] px-2 py-0.5 rounded">
            {CATEGORY_LABELS[ticket.category] ?? ticket.category}
          </span>
          <span
            className={`text-[9px] px-2 py-0.5 rounded border ${
              ticket.status === "OPEN"
                ? "bg-[#0a1a0a] text-[#22c55e] border-[#22c55e44]"
                : "bg-[#1a1a1a] text-[#6a6780] border-[#2d2b3e]"
            }`}
          >
            {ticket.status}
          </span>
        </div>
        <h1 className="text-[20px] font-semibold text-[#e8e6f0] mb-1">{ticket.subject}</h1>
        <p className="text-[11px] text-[#6a6780]">
          Opened {new Date(ticket.createdAt).toLocaleDateString("en-US", {
            month: "long", day: "numeric", year: "numeric",
          })}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {/* Original message */}
        <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg p-4">
          <div className="text-[10px] text-[#9490b0] mb-2">You</div>
          <p className="text-[13px] text-[#e8e6f0] leading-relaxed whitespace-pre-wrap">
            {ticket.message}
          </p>
        </div>

        {/* Thread messages */}
        {ticket.messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-lg p-4 text-[13px] leading-relaxed whitespace-pre-wrap ${
              msg.senderIsStaff
                ? "bg-[#2d1a0a] border border-[#f9731630] ml-4"
                : "bg-[#0d0d12] border border-[#2d2b3e] mr-4"
            }`}
          >
            <div className="text-[10px] mb-2" style={{ color: msg.senderIsStaff ? "#f97316" : "#9490b0" }}>
              {msg.senderIsStaff ? "Plextoria Support" : "You"} · {new Date(msg.createdAt).toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric",
              })}
            </div>
            {msg.body}
          </div>
        ))}
      </div>

      {ticket.status === "OPEN" && (
        <div className="mt-6">
          <TicketThread ticketId={ticket.id} />
        </div>
      )}

      {ticket.status === "CLOSED" && (
        <div className="mt-6 text-center text-[12px] text-[#6a6780]">
          This ticket is closed. <a href="/support" className="text-[#f97316] hover:underline">Open a new ticket</a> if you need further help.
        </div>
      )}
    </div>
  );
}
