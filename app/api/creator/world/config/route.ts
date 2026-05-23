import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json();
  const { gameId, creativeMode, pvp, damage, timeSpeed, maxUsers } = body;

  if (!gameId) return NextResponse.json({ error: "Missing gameId." }, { status: 400 });

  // At least one setting must be provided
  const hasCreativeMode = creativeMode !== undefined;
  const hasPvp = pvp !== undefined;
  const hasDamage = damage !== undefined;
  const hasTimeSpeed = timeSpeed !== undefined;
  const hasMaxUsers = maxUsers !== undefined;

  if (!hasCreativeMode && !hasPvp && !hasDamage && !hasTimeSpeed && !hasMaxUsers)
    return NextResponse.json({ error: "No settings provided." }, { status: 400 });

  if (hasCreativeMode && typeof creativeMode !== "boolean")
    return NextResponse.json({ error: "creativeMode must be a boolean." }, { status: 400 });
  if (hasPvp && typeof pvp !== "boolean")
    return NextResponse.json({ error: "pvp must be a boolean." }, { status: 400 });
  if (hasDamage && typeof damage !== "boolean")
    return NextResponse.json({ error: "damage must be a boolean." }, { status: 400 });
  if (hasTimeSpeed && (!Number.isInteger(timeSpeed) || timeSpeed < 0))
    return NextResponse.json({ error: "timeSpeed must be a non-negative integer." }, { status: 400 });
  if (hasMaxUsers && (!Number.isInteger(maxUsers) || maxUsers < 1 || maxUsers > 100))
    return NextResponse.json({ error: "maxUsers must be between 1 and 100." }, { status: 400 });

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

  const payload: Record<string, boolean | number> = {};
  if (hasCreativeMode) payload.creativeMode = creativeMode;
  if (hasPvp) payload.pvp = pvp;
  if (hasDamage) payload.damage = damage;
  if (hasTimeSpeed) payload.timeSpeed = timeSpeed;
  if (hasMaxUsers) payload.maxUsers = maxUsers;

  const res = await fetch(
    `${ORCHESTRATOR_URL}/world/config/set?gameId=${gameId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": ORCHESTRATOR_SECRET,
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const data = await res.json();
    return NextResponse.json({ error: data.error ?? "Orchestrator error." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
