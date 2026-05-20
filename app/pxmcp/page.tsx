import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModerator } from "@/lib/isModerator";
import { isSuperModerator } from "@/lib/isSuperModerator";
import { redirect } from "next/navigation";
import { ReportList } from "@/components/mod/ReportList";
import { BanForm } from "@/components/mod/BanForm";
import { BannedUsersList } from "@/components/mod/BannedUsersList";
import { ModMessageViewer } from "@/components/mod/ModMessageViewer";
import { EditUserForm } from "@/components/mod/EditUserForm";

export default async function ModPage() {
  const session = await auth();

  if (!session?.user?.id) redirect("/api/auth/signin");
  if (!(await isModerator(session.user.id))) redirect("/");

  const superMod = await isSuperModerator(session.user.id);

  const openPlayerReports = await prisma.report.findMany({
    where: { status: "OPEN", type: "PLAYER" },
    orderBy: { createdAt: "asc" },
    include: {
      reporter: { select: { id: true, username: true } },
      reportedUser: { select: { id: true, username: true } },
      game: { select: { id: true, title: true } },
    },
  });

  const openGameReports = await prisma.report.findMany({
    where: { status: "OPEN", type: "GAME" },
    orderBy: { createdAt: "asc" },
    include: {
      reporter: { select: { id: true, username: true } },
      reportedUser: { select: { id: true, username: true } },
      game: { select: { id: true, title: true } },
    },
  });

  const bannedUsers = await prisma.user.findMany({
    where: { isBanned: true },
    orderBy: { bannedAt: "desc" },
    select: {
      id: true,
      username: true,
      banReason: true,
      bannedUntil: true,
      bannedAt: true,
      bannedByUser: { select: { username: true } },
    },
  });

  const allUsers = await prisma.user.findMany({
    orderBy: { username: "asc" },
    select: { id: true, username: true },
  });

  const serializeReport = (r: typeof openPlayerReports[0]) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  });

  const serializedPlayerReports = openPlayerReports.map(serializeReport);
  const serializedGameReports = openGameReports.map(serializeReport);

  const serializedBanned = bannedUsers.map(u => ({
    ...u,
    bannedUntil: u.bannedUntil?.toISOString() ?? null,
    bannedAt: u.bannedAt?.toISOString() ?? null,
  }));

  const totalOpenReports = openPlayerReports.length + openGameReports.length;
  const totalResolved = await prisma.report.count({ where: { status: { not: "OPEN" } } });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-[18px] font-medium text-[#e8e6f0]">
          Plextoria Moderation Panel
        </h1>
        <span className="bg-[#0a1a2d] text-[#3b82f6] border border-[#3b82f633] text-[9px] px-2 py-0.5 rounded">
          {superMod ? "SUPER-MOD" : "MOD"}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { value: totalOpenReports, label: "Open reports", highlight: totalOpenReports > 0 },
          { value: bannedUsers.length, label: "Banned users", highlight: false },
          { value: totalResolved, label: "Resolved reports", highlight: false },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-lg p-3 text-center"
          >
            <div className={`text-[20px] font-medium ${stat.highlight ? "text-[#e24b4a]" : "text-[#f97316]"}`}>
              {stat.value}
            </div>
            <div className="text-[10px] text-[#9490b0] mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Player reports */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Player reports
          {openPlayerReports.length > 0 && (
            <span className="ml-2 text-[#e24b4a]">({openPlayerReports.length})</span>
          )}
        </div>
        <ReportList reports={serializedPlayerReports} />
      </div>

      {/* Game reports */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Game reports
          {openGameReports.length > 0 && (
            <span className="ml-2 text-[#e24b4a]">({openGameReports.length})</span>
          )}
        </div>
        <ReportList reports={serializedGameReports} />
      </div>

      {/* Issue ban */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Issue ban
        </div>
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <BanForm users={allUsers} isSuperMod={superMod} />
        </div>
      </div>

      {/* Banned users */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Banned users
        </div>
        <BannedUsersList users={serializedBanned} isSuperMod={superMod} />
      </div>

      {/* Edit user profile */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Edit user profile
        </div>
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <EditUserForm users={allUsers} isSuperMod={superMod} />
        </div>
      </div>

      {/* Message viewer */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Review messages
        </div>
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <ModMessageViewer users={allUsers} />
        </div>
      </div>
    </div>
  );
}