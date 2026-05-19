import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { conversationId } = await params;

  // Verify the user is a participant
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

  const isParticipant =
    conversation.participantAId === session.user.id ||
    conversation.participantBId === session.user.id;

  if (!isParticipant) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    include: {
      sender: { select: { id: true, username: true, avatarData: true } },
    },
  });

  // Mark messages from the other user as read
  await prisma.message.updateMany({
    where: {
      conversationId,
      isRead: false,
      senderId: { not: session.user.id },
    },
    data: { isRead: true },
  });

  return NextResponse.json(messages);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { conversationId } = await params;
  const { body } = await req.json();

  if (!body || !body.trim()) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  if (body.trim().length > 2000) {
    return NextResponse.json({ error: "Message too long." }, { status: 400 });
  }

  // Verify the user is a participant
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

  const isParticipant =
    conversation.participantAId === session.user.id ||
    conversation.participantBId === session.user.id;

  if (!isParticipant) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: session.user.id,
      body: body.trim(),
    },
    include: {
      sender: { select: { id: true, username: true, avatarData: true } },
    },
  });

  // Touch updatedAt on the conversation so it sorts to the top
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  return NextResponse.json(message);
}
