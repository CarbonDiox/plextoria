import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  if (!(await isAdmin(session.user.id))) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { gameId, action, reason } = await req.json();

  const validActions = ["approve", "reject", "suspend", "restore"];
  if (!gameId || !validActions.includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const statusMap: Record<string, string> = {
    approve: "LIVE",
    reject: "REJECTED",
    suspend: "SUSPENDED",
    restore: "LIVE",
  };

  const notificationTypeMap: Record<string, string | null> = {
    approve: "GAME_APPROVED",
    reject: "GAME_REJECTED",
    suspend: "GAME_SUSPENDED",
    restore: "GAME_RESTORED",
  };

  const game = await prisma.game.update({
    where: { id: gameId },
    data: {
      status: statusMap[action] as any,
      publishedAt: action === "approve" || action === "restore" ? new Date() : undefined,
    },
    include: {
      developers: {
        where: { role: "OWNER" },
      },
    },
  });

  // Stop the server on reject -- world is no longer active until owner re-submits
  if (action === "reject") {
    try {
      await fetch(`${ORCHESTRATOR_URL}/stop?gameId=${gameId}`, {
        method: "POST",
        headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
      });
    } catch (err) {
      console.error("Orchestrator stop failed:", err);
    }
  }

  // Stop the server on suspend
  if (action === "suspend") {
    try {
      await fetch(`${ORCHESTRATOR_URL}/stop?gameId=${gameId}`, {
        method: "POST",
        headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
      });
    } catch (err) {
      console.error("Orchestrator stop failed:", err);
    }
  }

  // Restart the server on restore
  if (action === "restore") {
    try {
      await fetch(`${ORCHESTRATOR_URL}/start?gameId=${gameId}`, {
        method: "POST",
        headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
      });
    } catch (err) {
      console.error("Orchestrator start failed:", err);
    }
  }

  const notificationType = notificationTypeMap[action];
  if (notificationType && game.developers[0]?.userId) {
    await prisma.notification.create({
      data: {
        userId: game.developers[0].userId,
        type: notificationType as any,
        payload: {
          gameId,
          gameTitle: game.title,
          ...(reason ? { reason } : {}),
        },
      },
    });
  }

  return NextResponse.json({ ok: true });
}