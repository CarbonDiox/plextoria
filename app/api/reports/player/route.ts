import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const VALID_REASONS = [
  "INAPPROPRIATE_CONTENT",
  "HARASSMENT",
  "SPAM",
  "CHEATING",
  "INAPPROPRIATE_USERNAME",
  "OTHER",
];

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { reportedUserId, reason, details } = await req.json();

  if (!reportedUserId || !reason) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!VALID_REASONS.includes(reason)) {
    return NextResponse.json({ error: "Invalid reason." }, { status: 400 });
  }

  if (reportedUserId === session.user.id) {
    return NextResponse.json({ error: "You cannot report yourself." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: reportedUserId } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  // Prevent duplicate open reports against the same user
  const existing = await prisma.report.findFirst({
    where: {
      reporterId: session.user.id,
      reportedUserId,
      type: "PLAYER",
      status: "OPEN",
    },
  });
  if (existing) {
    return NextResponse.json({ error: "You already have an open report against this user." }, { status: 400 });
  }

  await prisma.report.create({
    data: {
      type: "PLAYER",
      reporterId: session.user.id,
      reportedUserId,
      playerReason: reason,
      details: details ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
