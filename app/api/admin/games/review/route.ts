import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  if (!(await isAdmin(session.user.id))) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { gameId, action } = await req.json();

  if (!gameId || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  await prisma.game.update({
    where: { id: gameId },
    data: {
      status: action === "approve" ? "LIVE" : "REJECTED",
      publishedAt: action === "approve" ? new Date() : null,
    },
  });

  return NextResponse.json({ ok: true });
}
