import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { badgeId, name, description, icon, color, sortOrder, iconType, iconImage } = await req.json();
  if (!badgeId) return NextResponse.json({ error: "Missing badgeId." }, { status: 400 });

  await prisma.badge.update({
    where: { id: badgeId },
    data: {
      name,
      description: description ?? "",
      icon: icon ?? "",
      color,
      sortOrder,
      iconType: iconType ?? "EMOJI",
      iconImage: iconType === "IMAGE" ? iconImage : null,
    },
  });

  return NextResponse.json({ ok: true });
}