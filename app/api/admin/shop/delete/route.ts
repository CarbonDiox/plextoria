import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id } = await req.json();

  if (!id) return NextResponse.json({ error: "Missing item id." }, { status: 400 });

  const existing = await prisma.shopItem.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Item not found." }, { status: 404 });

  await prisma.userInventory.deleteMany({ where: { itemId: id } });
  await prisma.shopOrder.deleteMany({ where: { itemId: id } });
  await prisma.shopItem.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
