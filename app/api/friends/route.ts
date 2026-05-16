import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// POST /api/friends — send a friend request
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { receiverId } = await req.json();

  if (!receiverId) {
    return NextResponse.json({ error: "Missing receiverId." }, { status: 400 });
  }

  if (receiverId === session.user.id) {
    return NextResponse.json({ error: "You can't friend yourself." }, { status: 400 });
  }

  // Check if blocked in either direction
  const block = await prisma.block.findFirst({
    where: {
      OR: [
        { blockerId: session.user.id, blockedId: receiverId },
        { blockerId: receiverId, blockedId: session.user.id },
      ],
    },
  });

  if (block) {
    return NextResponse.json({ error: "Unable to send request." }, { status: 403 });
  }

  // Check if already friends
  const friendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        { userAId: session.user.id, userBId: receiverId },
        { userAId: receiverId, userBId: session.user.id },
      ],
    },
  });

  if (friendship) {
    return NextResponse.json({ error: "Already friends." }, { status: 409 });
  }

  // Check if a pending request already exists
  const existing = await prisma.friendRequest.findFirst({
    where: {
      senderId: session.user.id,
      receiverId,
      status: "PENDING",
    },
  });

  if (existing) {
    return NextResponse.json({ error: "Request already sent." }, { status: 409 });
  }

  // Create the friend request
  const request = await prisma.friendRequest.create({
    data: {
      senderId: session.user.id,
      receiverId,
    },
  });

  // Create a notification for the receiver
  await prisma.notification.create({
    data: {
      userId: receiverId,
      type: "FRIEND_REQUEST",
      payload: {
        requestId: request.id,
        fromUserId: session.user.id,
      },
    },
  });

  return NextResponse.json({ ok: true });
}
