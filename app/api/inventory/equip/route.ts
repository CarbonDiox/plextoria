import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { itemId, category, equip } = await req.json();

  if (!itemId || !category || typeof equip !== "boolean")
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  // Verify the user owns this item
  const owned = await prisma.userInventory.findUnique({
    where: { userId_itemId: { userId: session.user.id, itemId } },
  });

  if (!owned)
    return NextResponse.json({ error: "Item not owned." }, { status: 403 });

  if (equip) {
    // Unequip any other item in the same category first
    await prisma.userInventory.updateMany({
      where: {
        userId: session.user.id,
        isEquipped: true,
        item: { category: category as any },
      },
      data: { isEquipped: false },
    });

    // Equip this item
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

  return NextResponse.json({ ok: true });
}
