import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { gameId } = await req.json();

  if (!gameId || typeof gameId !== "string") {
    return NextResponse.json({ error: "Missing gameId" }, { status: 400 });
  }

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    select: { id: true, status: true },
  });

  if (!game || game.status !== "LIVE") {
    return NextResponse.json({ error: "Game not available" }, { status: 404 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, username: true, minetestPassword: true },
  });

  if (!user?.minetestPassword) {
    return NextResponse.json({ error: "Account not fully set up" }, { status: 400 });
  }

  // Fetch current VIP and port from orchestrator
  const orchestratorUrl = process.env.ORCHESTRATOR_URL;
  const orchestratorSecret = process.env.ORCHESTRATOR_SECRET;

  let serverHost: string;
  let port: number;

  try {
    const statusRes = await fetch(`${orchestratorUrl}/status`, {
      headers: { "x-orchestrator-secret": orchestratorSecret! },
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

  const token = "pxt_" + crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 1000);

  await prisma.playToken.create({
    data: {
      token,
      userId: user.id,
      gameId: game.id,
      expiresAt,
    },
  });

  return NextResponse.json({ token, username: user.username, serverHost, port });
}