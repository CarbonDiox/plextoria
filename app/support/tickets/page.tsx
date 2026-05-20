import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

const CATEGORY_LABELS: Record<string, string> = {
  ACCOUNT: "Account Issue",
  BAN_APPEAL: "Ban Appeal",
  BUG_REPORT: "Bug Report",
  OTHER: "Other",
};

export default async function SupportTicketsPage() {
  const session = await auth();

  if (!session?.user?.id) redirect("/api/auth/signin");

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div className="max-w-xl mx-auto px-4 py-12 w-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">My Support Tickets</h1>
          <p className="text-[13px] text-[#9490b0]">Track your open and closed support requests.</p>
        </div>
        <Link
          href="/support"
          className="bg-[#f97316] text-white text-[12px] font-medium px-3 py-2 rounded-lg flex-shrink-0"
        >
          + New ticket
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-8 text-center">
          <p className="text-[13px] text-[#6a6780]">You have no support tickets.</p>
          <Link href="/support" className="text-[13px] text-[#f97316] hover:underline mt-2 inline-block">
            Submit one
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/support/tickets/${ticket.id}`}
              className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 flex items-center justify-between gap-3 hover:border-[#f9731655] transition-colors"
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
                  {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                    month: "short", day: "numeric", year: "numeric",
                  })}
                </div>
              </div>
              <span
                className={`text-[9px] px-2 py-0.5 rounded border flex-shrink-0 ${
                  ticket.status === "OPEN"
                    ? "bg-[#0a1a0a] text-[#22c55e] border-[#22c55e44]"
                    : "bg-[#1a1a1a] text-[#6a6780] border-[#2d2b3e]"
                }`}
              >
                {ticket.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
