import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

const ALLOWED_PRIVS = new Set(["interact", "shout", "fly", "fast", "noclip"]);
const ALLOWED_MAPGEN = new Set(["FLAT", "TERRAIN"]);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json();
  const { gameId, creativeMode, pvp, damage, fallDamage, timeSpeed, maxUsers, defaultPrivs, visitorInteract, mapgen } = body;

  if (!gameId) return NextResponse.json({ error: "Missing gameId." }, { status: 400 });

  const hasCreativeMode    = creativeMode !== undefined;
  const hasPvp             = pvp !== undefined;
  const hasDamage          = damage !== undefined;
  const hasFallDamage      = fallDamage !== undefined;
  const hasTimeSpeed       = timeSpeed !== undefined;
  const hasMaxUsers        = maxUsers !== undefined;
  const hasDefaultPrivs    = defaultPrivs !== undefined;
  const hasVisitorInteract = visitorInteract !== undefined;
  const hasMapgen          = mapgen !== undefined;

  if (!hasCreativeMode && !hasPvp && !hasDamage && !hasFallDamage && !hasTimeSpeed && !hasMaxUsers && !hasDefaultPrivs && !hasVisitorInteract && !hasMapgen)
    return NextResponse.json({ error: "No settings provided." }, { status: 400 });

  if (hasCreativeMode && typeof creativeMode !== "boolean")
    return NextResponse.json({ error: "creativeMode must be a boolean." }, { status: 400 });
  if (hasPvp && typeof pvp !== "boolean")
    return NextResponse.json({ error: "pvp must be a boolean." }, { status: 400 });
  if (hasDamage && typeof damage !== "boolean")
    return NextResponse.json({ error: "damage must be a boolean." }, { status: 400 });
  if (hasFallDamage && typeof fallDamage !== "boolean")
    return NextResponse.json({ error: "fallDamage must be a boolean." }, { status: 400 });
  if (hasTimeSpeed && (!Number.isInteger(timeSpeed) || timeSpeed < 0))
    return NextResponse.json({ error: "timeSpeed must be a non-negative integer." }, { status: 400 });
  if (hasMaxUsers && (!Number.isInteger(maxUsers) || maxUsers < 1 || maxUsers > 100))
    return NextResponse.json({ error: "maxUsers must be between 1 and 100." }, { status: 400 });
  if (hasVisitorInteract && typeof visitorInteract !== "boolean")
    return NextResponse.json({ error: "visitorInteract must be a boolean." }, { status: 400 });
  if (hasMapgen && !ALLOWED_MAPGEN.has(mapgen))
    return NextResponse.json({ error: "mapgen must be FLAT or TERRAIN." }, { status: 400 });
  if (hasDefaultPrivs) {
    if (typeof defaultPrivs !== "string")
      return NextResponse.json({ error: "defaultPrivs must be a string." }, { status: 400 });
    const privList = defaultPrivs.split(",").map((p: string) => p.trim()).filter(Boolean);
    if (!privList.includes("interact"))
      return NextResponse.json({ error: "interact priv is required." }, { status: 400 });
    if (!privList.every((p: string) => ALLOWED_PRIVS.has(p)))
      return NextResponse.json({ error: "Invalid priv in defaultPrivs." }, { status: 400 });
  }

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

  const payload: Record<string, boolean | number | string> = {};
  if (hasCreativeMode)    payload.creativeMode    = creativeMode;
  if (hasPvp)             payload.pvp             = pvp;
  if (hasDamage)          payload.damage          = damage;
  if (hasFallDamage)      payload.fallDamage      = fallDamage;
  if (hasTimeSpeed)       payload.timeSpeed       = timeSpeed;
  if (hasMaxUsers)        payload.maxUsers        = maxUsers;
  if (hasDefaultPrivs)    payload.defaultPrivs    = defaultPrivs;
  if (hasVisitorInteract) payload.visitorInteract = visitorInteract;
  if (hasMapgen)          payload.mapgen          = mapgen;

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
