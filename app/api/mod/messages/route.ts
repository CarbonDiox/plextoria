import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModerator } from "@/lib/isModerator";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isModerator(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) return NextResponse.json({ error: "Missing userId." }, { status: 400 });

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true },
  });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { participantAId: userId },
        { participantBId: userId },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      participantA: { select: { id: true, username: true } },
      participantB: { select: { id: true, username: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      _count: { select: { messages: true } },
    },
  });

  const result = conversations.map(c => ({
    id: c.id,
    updatedAt: c.updatedAt.toISOString(),
    other: c.participantAId === userId ? c.participantB : c.participantA,
    lastMessage: c.messages[0]
      ? { body: c.messages[0].body, createdAt: c.messages[0].createdAt.toISOString() }
      : null,
    messageCount: c._count.messages,
  }));

  return NextResponse.json({ user, conversations: result });
}
