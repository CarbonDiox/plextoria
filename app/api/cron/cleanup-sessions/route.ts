import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cutoff = new Date(Date.now() - 5 * 60 * 1000);

  const staleSessions = await prisma.gameSession.findMany({
    where: {
      endedAt: null,
      lastHeartbeat: { lt: cutoff },
    },
    select: { id: true, userId: true, gameId: true, joinedAt: true },
  });

  if (staleSessions.length === 0) {
    return NextResponse.json({ ok: true, closed: 0 });
  }

  const now = new Date();

  for (const session of staleSessions) {
    const playtimeSeconds = Math.floor((now.getTime() - session.joinedAt.getTime()) / 1000);

    await prisma.gameSession.update({
      where: { id: session.id },
      data: { endedAt: now, playtimeSeconds },
    });

    await prisma.game.update({
      where: { id: session.gameId },
      data: { totalPlays: { increment: 1 } },
    });

    if (session.userId) {
      await prisma.userStats.upsert({
        where: { userId: session.userId },
        create: {
          userId: session.userId,
          totalPlaytimeSeconds: playtimeSeconds,
        },
        update: {
          totalPlaytimeSeconds: { increment: playtimeSeconds },
        },
      });
    }
  }

  return NextResponse.json({ ok: true, closed: staleSessions.length });
}
