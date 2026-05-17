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
    restore: null,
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

  console.log("game developers:", JSON.stringify(game.developers));
  console.log("notification type:", notificationTypeMap[action]);

  const notificationType = notificationTypeMap[action];
  if (notificationType && game.developers[0]?.userId) {
    await prisma.notification.create({
      data: {
        userId: game.developers[0].userId,
        type: notificationType as any,
        payload: { gameId, gameTitle: game.title },
      },
    });
  }

  return NextResponse.json({ ok: true });
}