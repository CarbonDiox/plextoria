import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { category, subject, message } = await req.json();

  if (!category || !subject?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  const validCategories = ["ACCOUNT", "BAN_APPEAL", "BUG_REPORT", "OTHER"];
  if (!validCategories.includes(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }

  await prisma.supportTicket.create({
    data: {
      userId: session.user.id,
      category,
      subject: subject.trim(),
      message: message.trim(),
    },
  });

  return NextResponse.json({ ok: true });
}
