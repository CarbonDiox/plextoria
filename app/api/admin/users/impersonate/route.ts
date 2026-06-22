import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";
import { mintImpersonationToken } from "@/lib/impersonation";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  // Refuse to impersonate while already impersonating -- avoids confusing chains.
  if (session.user.impersonatedBy) {
    return NextResponse.json({ error: "Already impersonating. Return to admin first." }, { status: 400 });
  }

  const { targetUserId } = await req.json();
  if (typeof targetUserId !== "string" || !targetUserId) {
    return NextResponse.json({ error: "targetUserId is required." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, username: true },
  });
  if (!target) {
    return NextResponse.json({ error: "Target user not found." }, { status: 404 });
  }

  const token = mintImpersonationToken(target.id, session.user.id);
  return NextResponse.json({ ok: true, token, username: target.username });
}
