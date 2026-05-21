import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { GameGrid } from "@/components/GameGrid";

export default async function WorldsPage() {
  const session = await auth();

  const worlds = await prisma.game.findMany({
    where: { status: "LIVE" },
    orderBy: { totalPlays: "desc" },
    include: {
      _count: {
        select: { sessions: { where: { endedAt: null } } },
      },
      developers: {
        where: { role: "OWNER" },
        include: {
          user: {
            select: {
              username: true,
              badges: { include: { badge: true } },
            },
          },
        },
        take: 1,
      },
    },
  });

  const totalWorlds = await prisma.game.count({ where: { status: "LIVE" } });

  // Fetch the current user's own non-LIVE worlds to pin at top
  const ownWorlds = session?.user?.id
    ? await prisma.game.findMany({
        where: {
          ownerId: session.user.id,
          status: { in: ["DRAFT", "PENDING_REVIEW", "REJECTED", "SUSPENDED"] },
        },
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { sessions: { where: { endedAt: null } } },
          },
          developers: {
            where: { role: "OWNER" },
            include: {
              user: {
                select: {
                  username: true,
                  badges: { include: { badge: true } },
                },
              },
            },
            take: 1,
          },
        },
      })
    : [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      <GameGrid games={worlds} totalGames={totalWorlds} ownWorlds={ownWorlds} />
    </div>
  );
}