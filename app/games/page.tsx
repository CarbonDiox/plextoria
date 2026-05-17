import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { GameGrid } from "@/components/GameGrid";

export default async function GamesPage() {
  const games = await prisma.game.findMany({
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

  const totalGames = await prisma.game.count({ where: { status: "LIVE" } });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 w-full">
      <GameGrid games={games} totalGames={totalGames} />
    </div>
  );
}