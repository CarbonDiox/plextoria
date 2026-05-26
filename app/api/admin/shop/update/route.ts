import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id, name, description, category, price, skinOverlay, previewImage, isAvailable, releasedAt } = await req.json();

  if (!id) return NextResponse.json({ error: "Missing item id." }, { status: 400 });
  if (!name || !category) return NextResponse.json({ error: "Name and category are required." }, { status: 400 });

  const existing = await prisma.shopItem.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Item not found." }, { status: 404 });

  const item = await prisma.shopItem.update({
    where: { id },
    data: {
      name,
      description: description ?? "",
      category,
      price: price ?? null,
      ...(skinOverlay !== undefined && { skinOverlay: skinOverlay || null }),
      ...(previewImage !== undefined && { previewImage: previewImage || null }),
      isAvailable: isAvailable ?? true,
      releasedAt: releasedAt ? new Date(releasedAt) : null,
    },
  });

  return NextResponse.json({ ok: true, item });
}