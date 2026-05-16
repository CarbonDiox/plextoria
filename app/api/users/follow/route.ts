import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// POST — toggle follow/unfollow
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { followingId } = await req.json();

  if (!followingId) {
    return NextResponse.json({ error: "Missing followingId." }, { status: 400 });
  }

  if (followingId === session.user.id) {
    return NextResponse.json({ error: "You can't follow yourself." }, { status: 400 });
  }

  // Check if already following
  const existing = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: session.user.id,
        followingId,
      },
    },
  });

  if (existing) {
    // Unfollow
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId,
        },
      },
    });
    return NextResponse.json({ ok: true, following: false });
  } else {
    // Follow
    await prisma.follow.create({
      data: {
        followerId: session.user.id,
        followingId,
      },
    });
    return NextResponse.json({ ok: true, following: true });
  }
}
