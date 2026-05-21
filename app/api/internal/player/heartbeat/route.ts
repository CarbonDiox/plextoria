import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const secret = req.headers.get("x-plextoria-secret");
  if (secret !== process.env.INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { sessionId } = body;

  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const session = await prisma.gameSession.findUnique({
    where: { id: sessionId },
    select: { id: true, endedAt: true },
  });

  if (!session || session.endedAt) {
    return NextResponse.json({ error: "Session not found or already ended" }, { status: 404 });
  }

  await prisma.gameSession.update({
    where: { id: sessionId },
    data: { lastHeartbeat: new Date() },
  });

  return NextResponse.json({ ok: true });
}
