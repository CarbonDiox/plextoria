import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { redirect } from "next/navigation";
import { GameReviewActions } from "@/components/admin/GameReviewActions";
import { GameStatusForm } from "@/components/admin/GameStatusForm";
import { BadgeGrantForm } from "@/components/admin/BadgeGrantForm";

export default async function AdminPage() {
  const session = await auth();

  if (!session?.user?.id) redirect("/api/auth/signin");

  const admin = await isAdmin(session.user.id);
  if (!admin) redirect("/");

  const pendingGames = await prisma.game.findMany({
    where: { status: "PENDING_REVIEW" },
    orderBy: { createdAt: "asc" },
    include: {
      developers: {
        where: { role: "OWNER" },
        include: { user: { select: { username: true } } },
      },
    },
  });

  const allGames = await prisma.game.findMany({
    where: { status: { not: "PENDING_REVIEW" } },
    orderBy: { createdAt: "desc" },
    include: {
      developers: {
        where: { role: "OWNER" },
        include: { user: { select: { username: true } } },
      },
    },
  });

  const badges = await prisma.badge.findMany({
    orderBy: { name: "asc" },
  });

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, username: true, createdAt: true },
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-[18px] font-medium text-[#e8e6f0]">
          Plextoria Control Panel
        </h1>
        <span className="bg-[#2d0a0a] text-[#e24b4a] border border-[#e24b4a33] text-[9px] px-2 py-0.5 rounded">
          ADMIN
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          {
            value: await prisma.user.count(),
            label: "Total users",
          },
          {
            value: await prisma.game.count({ where: { status: "LIVE" } }),
            label: "Live games",
          },
          {
            value: pendingGames.length,
            label: "Pending review",
            highlight: pendingGames.length > 0,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-lg p-3 text-center"
          >
            <div
              className={`text-[20px] font-medium ${
                stat.highlight ? "text-[#e24b4a]" : "text-[#f97316]"
              }`}
            >
              {stat.value}
            </div>
            <div className="text-[10px] text-[#9490b0] mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Pending games */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Pending game review
        </div>
        {pendingGames.length === 0 ? (
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
            No games pending review.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {pendingGames.map((game) => (
              <div
                key={game.id}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
                      {game.title}
                    </div>
                    <div className="text-[11px] text-[#9490b0] mb-1">
                      by{" "}
                      {game.developers[0]?.user.username ?? "unknown"} ·{" "}
                      {game.category.charAt(0) + game.category.slice(1).toLowerCase()}
                    </div>
                    <div className="text-[11px] text-[#9490b0]">
                      Submitted{" "}
                      {new Date(game.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="text-[9px] bg-[#1a1c0a] text-[#639922] border border-[#3b6d1128] px-2 py-1 rounded flex-shrink-0">
                    PENDING
                  </div>
                </div>
                <div className="text-[12px] text-[#9490b0] mb-4 leading-relaxed">
                  {game.description}
                </div>
                {game.hasPlexstarShop && (
                  <div className="bg-[#2d1a0a] border border-[#f9731630] rounded-lg px-3 py-2 text-[11px] text-[#f97316] mb-4">
                    ✦ This game has in-game Plexstar purchases
                  </div>
                )}
                <GameReviewActions gameId={game.id} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manage games */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Manage games
        </div>
        {allGames.length === 0 ? (
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
            No games yet.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {allGames.map((game) => (
              <div
                key={game.id}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
                      {game.title}
                    </div>
                    <div className="text-[11px] text-[#9490b0]">
                      by {game.developers[0]?.user.username ?? "unknown"} ·{" "}
                      {game.category.charAt(0) + game.category.slice(1).toLowerCase()}
                    </div>
                  </div>
                  <div className={`text-[9px] px-2 py-1 rounded flex-shrink-0 border ${
                    game.status === "LIVE"
                      ? "bg-[#2d1a0a] text-[#f97316] border-[#f9731628]"
                      : game.status === "SUSPENDED"
                      ? "bg-[#1a0e0e] text-[#e24b4a] border-[#e24b4a28]"
                      : "bg-[#1e1c2a] text-[#9490b0] border-[#2d2b3e]"
                  }`}>
                    {game.status.replace("_", " ")}
                  </div>
                </div>
                <GameStatusForm gameId={game.id} currentStatus={game.status as any} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grant badge */}
      <div className="mb-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Grant badge
        </div>
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <BadgeGrantForm badges={badges} users={recentUsers} granterId={session.user.id} />
        </div>
      </div>
    </div>
  );
}