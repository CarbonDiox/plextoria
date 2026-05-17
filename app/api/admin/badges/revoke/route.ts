import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const admin = await isAdmin(session.user.id);
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { userId, badgeId } = await req.json();
  if (!userId || !badgeId) return NextResponse.json({ error: "Missing fields." }, { status: 400 });

  await prisma.userBadge.delete({
    where: { userId_badgeId: { userId, badgeId } },
  });

  return NextResponse.json({ ok: true });
}
