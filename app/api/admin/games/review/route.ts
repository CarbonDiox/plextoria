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

  await prisma.game.update({
    where: { id: gameId },
    data: {
      status: statusMap[action] as any,
      publishedAt: action === "approve" || action === "restore" ? new Date() : undefined,
    },
  });

  return NextResponse.json({ ok: true });
}
