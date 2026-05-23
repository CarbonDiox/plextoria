import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { gameId, creativeMode } = await req.json();

  if (!gameId || typeof creativeMode !== "boolean")
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  // Verify ownership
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

  if (world.status === "SUSPENDED")
    return NextResponse.json({ error: "Cannot configure a suspended world." }, { status: 403 });

  const res = await fetch(
    `${ORCHESTRATOR_URL}/world/config/set?gameId=${gameId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": ORCHESTRATOR_SECRET,
      },
      body: JSON.stringify({ creativeMode }),
    }
  );

  if (!res.ok) {
    const data = await res.json();
    return NextResponse.json({ error: data.error ?? "Orchestrator error." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
