import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

export async function POST(req: Request) {
  const secret = req.headers.get("x-plextoria-secret");
  if (secret !== process.env.INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { sessionId } = body;

  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const session = await prisma.gameSession.findUnique({
    where: { id: sessionId },
    select: { id: true, userId: true, gameId: true, joinedAt: true, endedAt: true },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  if (session.endedAt) {
    return NextResponse.json({ ok: true });
  }

  const now = new Date();
  const playtimeSeconds = Math.floor((now.getTime() - session.joinedAt.getTime()) / 1000);

  await prisma.gameSession.update({
    where: { id: sessionId },
    data: {
      endedAt: now,
      playtimeSeconds,
    },
  });

  await prisma.game.update({
    where: { id: session.gameId },
    data: {
      totalPlays: { increment: 1 },
    },
  });

  // Only update UserStats for registered users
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

  // On-demand stop: if world is non-LIVE, stop the server when last player leaves
  const game = await prisma.game.findUnique({
    where: { id: session.gameId },
    select: { status: true },
  });

  if (game && game.status !== "LIVE" && game.status !== "SUSPENDED") {
    const remainingSessions = await prisma.gameSession.count({
      where: { gameId: session.gameId, endedAt: null },
    });

    if (remainingSessions === 0) {
      try {
        await fetch(`${ORCHESTRATOR_URL}/stop?gameId=${session.gameId}`, {
          method: "POST",
          headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
        });
      } catch (err) {
        console.error("Orchestrator on-demand stop failed:", err);
        // Don't fail the leave response if orchestrator is unreachable
      }
    }
  }

  return NextResponse.json({ ok: true, playtimeSeconds });
}