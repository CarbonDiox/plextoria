import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import crypto from "crypto";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

// A session is considered active if it has no endedAt and heartbeated within the last 90 seconds
const ACTIVE_HEARTBEAT_THRESHOLD_MS = 90 * 1000;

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
    select: { id: true, status: true, ownerId: true },
  });

  if (!game) {
    return NextResponse.json({ error: "World not found" }, { status: 404 });
  }

  // Suspended worlds cannot be joined by anyone
  if (game.status === "SUSPENDED") {
    return NextResponse.json({ error: "World not available" }, { status: 403 });
  }

  // Non-LIVE worlds are owner or admin only
  if (game.status !== "LIVE" && game.ownerId !== session.user.id) {
    const admin = await isAdmin(session.user.id);
    if (!admin) {
      return NextResponse.json({ error: "World not available" }, { status: 403 });
    }
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, username: true, minetestPassword: true },
  });

  if (!user?.minetestPassword) {
    return NextResponse.json({ error: "Account not fully set up" }, { status: 400 });
  }

  // Push the skin to the game server. We await this so the file is on disk
  // before we start or restart the server. If it fails, log and continue --
  // the player will join with the default skin rather than being blocked.
  try {
    const skinRes = await fetch(`${ORCHESTRATOR_URL}/skin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": ORCHESTRATOR_SECRET,
      },
      body: JSON.stringify({ userId: user.id, username: user.username }),
    });
    if (!skinRes.ok) {
      console.error("Skin pre-fetch returned non-OK:", skinRes.status);
    }
  } catch (err) {
    console.error("Skin pre-fetch failed:", err);
  }

  let serverHost: string;
  let port: number;

  try {
    // Count sessions active within the last 90 seconds for this world
    const activeSessions = await prisma.gameSession.count({
      where: {
        gameId: game.id,
        endedAt: null,
        lastHeartbeat: {
          gte: new Date(Date.now() - ACTIVE_HEARTBEAT_THRESHOLD_MS),
        },
      },
    });

    if (activeSessions === 0) {
      // World is empty -- restart so Luanti picks up the skin texture at startup
      const restartRes = await fetch(
        `${ORCHESTRATOR_URL}/restart?gameId=${gameId}`,
        {
          method: "POST",
          headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
        }
      );

      if (!restartRes.ok) {
        return NextResponse.json(
          { error: "Could not start world server" },
          { status: 503 }
        );
      }

      const restartData = await restartRes.json();
      serverHost = restartData.vip;
      port = restartData.port;
    } else {
      // Players are online -- join without restarting, skin falls back to default this session
      const statusRes = await fetch(`${ORCHESTRATOR_URL}/status`, {
        headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
      });

      if (!statusRes.ok) {
        return NextResponse.json(
          { error: "Game server unavailable" },
          { status: 503 }
        );
      }

      const servers: { gameId: string; vip: string; port: number }[] =
        await statusRes.json();
      const entry = servers.find((s) => s.gameId === gameId);

      if (!entry) {
        return NextResponse.json(
          { error: "World server not running" },
          { status: 503 }
        );
      }

      serverHost = entry.vip;
      port = entry.port;
    }
  } catch {
    return NextResponse.json(
      { error: "Could not reach game server" },
      { status: 503 }
    );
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