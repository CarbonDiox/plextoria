import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isSuperModerator } from "@/lib/isSuperModerator";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isSuperModerator(session.user.id))) return NextResponse.json({ error: "Forbidden. Super-moderator or above required." }, { status: 403 });

  const { userId } = await req.json();

  if (!userId) {
    return NextResponse.json({ error: "Missing userId." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (!target.isBanned) return NextResponse.json({ error: "User is not banned." }, { status: 400 });

  await prisma.user.update({
    where: { id: userId },
    data: {
      isBanned: false,
      banReason: null,
      bannedUntil: null,
      bannedAt: null,
      bannedById: null,
    },
  });

  return NextResponse.json({ ok: true });
}
