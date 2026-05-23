import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const secret = req.headers.get("x-plextoria-secret");
  if (secret !== process.env.INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { username, gameId } = body;

  if (!username || typeof username !== "string") {
    return NextResponse.json({ error: "Missing username" }, { status: 400 });
  }

  if (!gameId || typeof gameId !== "string") {
    return NextResponse.json({ error: "Missing gameId" }, { status: 400 });
  }

  // Guest join flow
  if (username.startsWith("Guest_")) {
    const session = await prisma.gameSession.create({
      data: { gameId },
      select: { id: true },
    });

    return NextResponse.json({
      id: null,
      username,
      plexstarBalance: 0,
      sessionId: session.id,
      badges: [],
      isGuest: true,
    });
  }

  // Registered user flow
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      plexstarBalance: true,
      badges: {
        select: {
          badge: {
            select: { slug: true, color: true },
          },
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Close any stale open sessions for this user in this game
  await prisma.gameSession.updateMany({
    where: {
      userId: user.id,
      gameId,
      endedAt: null,
    },
    data: {
      endedAt: new Date(),
    },
  });

  const session = await prisma.gameSession.create({
    data: {
      userId: user.id,
      gameId,
    },
    select: { id: true },
  });

  const badges = user.badges.map((b) => ({
    slug: b.badge.slug,
    color: b.badge.color,
  }));

  return NextResponse.json({
    id: user.id,
    username: user.username,
    plexstarBalance: user.plexstarBalance,
    sessionId: session.id,
    badges,
    isGuest: false,
  });
}
