import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// POST /api/friends/respond - accept or decline a friend request
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { requestId, action } = await req.json();

  if (!requestId || !["accept", "decline"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const request = await prisma.friendRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  if (request.receiverId !== session.user.id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  if (request.status !== "PENDING") {
    return NextResponse.json({ error: "Request already responded to." }, { status: 409 });
  }

  if (action === "accept") {
    // Create friendship - always store lower UUID as userAId for uniqueness
    const [userAId, userBId] = [request.senderId, request.receiverId].sort();

    await prisma.$transaction([
      prisma.friendRequest.update({
        where: { id: requestId },
        data: { status: "ACCEPTED", respondedAt: new Date() },
      }),
      prisma.friendship.create({
        data: { userAId, userBId },
      }),
    ]);
  } else {
    await prisma.friendRequest.update({
      where: { id: requestId },
      data: { status: "DECLINED", respondedAt: new Date() },
    });
  }

  return NextResponse.json({ ok: true });
}
