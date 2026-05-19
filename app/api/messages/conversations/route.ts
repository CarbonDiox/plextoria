import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const userId = session.user.id;

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { participantAId: userId },
        { participantBId: userId },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      participantA: {
        select: { id: true, username: true, avatarData: true, lastSeenAt: true, badges: { include: { badge: true } } },
      },
      participantB: {
        select: { id: true, username: true, avatarData: true, lastSeenAt: true, badges: { include: { badge: true } } },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  // Count unread messages per conversation
  const withUnread = await Promise.all(
    conversations.map(async (c) => {
      const unread = await prisma.message.count({
        where: {
          conversationId: c.id,
          isRead: false,
          senderId: { not: userId },
        },
      });
      const other = c.participantAId === userId ? c.participantB : c.participantA;
      return { ...c, other, unread };
    })
  );

  return NextResponse.json(withUnread);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { otherUserId } = await req.json();
  if (!otherUserId) return NextResponse.json({ error: "Missing otherUserId." }, { status: 400 });
  if (otherUserId === session.user.id) return NextResponse.json({ error: "Cannot message yourself." }, { status: 400 });

  const other = await prisma.user.findUnique({ where: { id: otherUserId } });
  if (!other) return NextResponse.json({ error: "User not found." }, { status: 404 });

  // Always store lower ID as participantA for consistent uniqueness
  const [participantAId, participantBId] = [session.user.id, otherUserId].sort();

  const conversation = await prisma.conversation.upsert({
    where: { participantAId_participantBId: { participantAId, participantBId } },
    create: { participantAId, participantBId },
    update: {},
  });

  return NextResponse.json({ conversationId: conversation.id });
}
