import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const admin = await isAdmin(session.user.id);
  if (!admin)
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { message, type, isActive } = await req.json();

  if (isActive === false) {
    // Deactivate all announcements
    await prisma.siteAnnouncement.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });
    return NextResponse.json({ ok: true });
  }

  if (!message || typeof message !== "string" || message.trim() === "")
    return NextResponse.json({ error: "Message is required." }, { status: 400 });

  const validTypes = ["info", "warning", "maintenance"];
  if (!validTypes.includes(type))
    return NextResponse.json({ error: "Invalid type." }, { status: 400 });

  // Deactivate any existing active announcements then create a new one
  await prisma.siteAnnouncement.updateMany({
    where: { isActive: true },
    data: { isActive: false },
  });

  await prisma.siteAnnouncement.create({
    data: { message: message.trim(), type, isActive: true },
  });

  return NextResponse.json({ ok: true });
}
