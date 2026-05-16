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

  const { userId, badgeId, granterId } = await req.json();

  if (!userId || !badgeId) {
    return NextResponse.json({ error: "Missing fields." }, { status: 400 });
  }

  const existing = await prisma.userBadge.findUnique({
    where: { userId_badgeId: { userId, badgeId } },
  });

  if (existing) {
    return NextResponse.json({ error: "User already has this badge." }, { status: 409 });
  }

  await prisma.userBadge.create({
    data: {
      userId,
      badgeId,
      awardedById: granterId,
    },
  });

  return NextResponse.json({ ok: true });
}
