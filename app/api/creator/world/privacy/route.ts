import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { gameId, isPrivate } = await req.json();

  if (!gameId || typeof isPrivate !== "boolean")
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const world = await prisma.game.findFirst({
    where: {
      id: gameId,
      developers: {
        some: { userId: session.user.id, role: "OWNER" },
      },
    },
    select: { id: true, status: true },
  });

  if (!world)
    return NextResponse.json({ error: "World not found or not your world." }, { status: 404 });

  if (world.status !== "LIVE")
    return NextResponse.json({ error: "Only LIVE worlds can be made private." }, { status: 403 });

  await prisma.game.update({
    where: { id: gameId },
    data: { isPrivate },
  });

  return NextResponse.json({ ok: true });
}
