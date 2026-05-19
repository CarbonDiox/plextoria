import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModerator } from "@/lib/isModerator";
import { isSuperModerator } from "@/lib/isSuperModerator";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isModerator(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { userId, reason, durationDays } = await req.json();

  if (!userId || !reason) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  // durationDays null/undefined = permanent ban - requires super-moderator or above
  const isPermanent = durationDays === null || durationDays === undefined;

  if (isPermanent && !(await isSuperModerator(session.user.id))) {
    return NextResponse.json({ error: "Permanent bans require super-moderator or above." }, { status: 403 });
  }

  if (!isPermanent && (typeof durationDays !== "number" || durationDays < 1 || durationDays > 7)) {
    return NextResponse.json({ error: "Temporary bans must be between 1 and 7 days." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (target.isBanned) return NextResponse.json({ error: "User is already banned." }, { status: 400 });

  // Prevent banning admins or super-moderators
  const targetIsPrivileged = await prisma.userBadge.findFirst({
    where: {
      userId,
      badge: { slug: { in: ["administrator", "super-moderator"] } },
    },
  });
  if (targetIsPrivileged) {
    return NextResponse.json({ error: "You cannot ban this user." }, { status: 403 });
  }

  const bannedUntil = isPermanent
    ? null
    : new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: userId },
    data: {
      isBanned: true,
      banReason: reason,
      bannedUntil,
      bannedAt: new Date(),
      bannedById: session.user.id,
    },
  });

  return NextResponse.json({ ok: true });
}
