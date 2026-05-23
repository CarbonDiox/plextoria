import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

function generateGuestUsername(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `Guest_${suffix}`;
}

export async function POST(req: Request) {
  const { gameId } = await req.json();

  if (!gameId || typeof gameId !== "string") {
    return NextResponse.json({ error: "Missing gameId" }, { status: 400 });
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    select: { id: true, status: true, isPrivate: true },
  });

  if (!game || game.status !== "LIVE") {
    return NextResponse.json({ error: "Game not available" }, { status: 404 });
  }

  if (game.isPrivate) {
    return NextResponse.json({ error: "This world is currently private." }, { status: 403 });
  }

  let serverHost: string;
  let port: number;

  try {
    const statusRes = await fetch(`${ORCHESTRATOR_URL}/status`, {
      headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
    });

    if (!statusRes.ok) {
      return NextResponse.json({ error: "Game server unavailable" }, { status: 503 });
    }

    const servers: { gameId: string; vip: string; port: number }[] = await statusRes.json();
    const entry = servers.find((s) => s.gameId === gameId);

    if (!entry) {
      return NextResponse.json({ error: "Game server not running" }, { status: 503 });
    }

    serverHost = entry.vip;
    port = entry.port;
  } catch {
    return NextResponse.json({ error: "Could not reach game server" }, { status: 503 });
  }

  const guestUsername = generateGuestUsername();
  const token = "pxt_" + crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 1000);

  await prisma.guestPlayToken.create({
    data: {
      token,
      guestUsername,
      gameId: game.id,
      expiresAt,
    },
  });

  return NextResponse.json({ token, username: guestUsername, serverHost, port });
}
