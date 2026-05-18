import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { name, slug, color, icon, sortOrder } = await req.json();

  if (!name || !slug || !color || !icon) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  const existing = await prisma.badge.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ error: "A badge with that slug already exists." }, { status: 400 });

  const badge = await prisma.badge.create({
    data: {
      name,
      slug,
      description: "",
      color,
      icon,
      sortOrder: sortOrder ?? 999,
      awardType: "MANUAL",
    },
  });

  return NextResponse.json({ ok: true, badge });
}
