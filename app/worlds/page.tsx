import { prisma } from "@/lib/prisma";
import { GameGrid } from "@/components/GameGrid";

export default async function WorldsPage() {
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      <GameGrid games={worlds} totalGames={totalWorlds} />
    </div>
  );
}
