import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { itemId, category, equip } = await req.json();

  if (!itemId || !category || typeof equip !== "boolean")
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const owned = await prisma.userInventory.findUnique({
    where: { userId_itemId: { userId: session.user.id, itemId } },
  });

  if (!owned)
    return NextResponse.json({ error: "Item not owned." }, { status: 403 });

  if (equip) {
    await prisma.userInventory.updateMany({
      where: {
        userId: session.user.id,
        isEquipped: true,
        item: { category: category as any },
      },
      data: { isEquipped: false },
    });

    await prisma.userInventory.update({
      where: { userId_itemId: { userId: session.user.id, itemId } },
      data: { isEquipped: true },
    });
  } else {
    await prisma.userInventory.update({
      where: { userId_itemId: { userId: session.user.id, itemId } },
      data: { isEquipped: false },
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { username: true },
  });

  if (user) {
    fetch(`${ORCHESTRATOR_URL}/skin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": ORCHESTRATOR_SECRET,
      },
      body: JSON.stringify({ userId: session.user.id, username: user.username }),
    }).catch((err) => console.error("Skin push after equip failed:", err));
  }

  return NextResponse.json({ ok: true });
}
