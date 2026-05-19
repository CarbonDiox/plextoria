import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const VALID_REASONS = [
  "INAPPROPRIATE_CONTENT",
  "BROKEN",
  "MISLEADING_DESCRIPTION",
  "SCAM",
  "SPAM",
  "OTHER",
];

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { gameId, reason, details } = await req.json();

  if (!gameId || !reason) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!VALID_REASONS.includes(reason)) {
    return NextResponse.json({ error: "Invalid reason." }, { status: 400 });
  }

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return NextResponse.json({ error: "Game not found." }, { status: 404 });
  if (game.status !== "LIVE") return NextResponse.json({ error: "Game not found." }, { status: 404 });

  // Prevent duplicate open reports against the same game
  const existing = await prisma.report.findFirst({
    where: {
      reporterId: session.user.id,
      gameId,
      type: "GAME",
      status: "OPEN",
    },
  });
  if (existing) {
    return NextResponse.json({ error: "You already have an open report against this game." }, { status: 400 });
  }

  await prisma.report.create({
    data: {
      type: "GAME",
      reporterId: session.user.id,
      gameId,
      gameReason: reason,
      details: details ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
