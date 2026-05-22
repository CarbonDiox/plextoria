import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { itemId } = await req.json();
  if (!itemId) return NextResponse.json({ error: "Missing itemId." }, { status: 400 });

  const item = await prisma.shopItem.findUnique({ where: { id: itemId } });
  if (!item || !item.isAvailable) {
    return NextResponse.json({ error: "Item not available." }, { status: 404 });
  }

  const alreadyOwned = await prisma.userInventory.findUnique({
    where: { userId_itemId: { userId: session.user.id, itemId } },
  });
  if (alreadyOwned) {
    return NextResponse.json({ error: "You already own this item." }, { status: 400 });
  }

  const price = item.price ?? 0;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { plexstarBalance: true },
  });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (user.plexstarBalance < price) {
    return NextResponse.json({ error: "Not enough Plexstars." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: session.user.id },
      data: { plexstarBalance: { decrement: price } },
    }),
    prisma.shopOrder.create({
      data: { userId: session.user.id, itemId, pricePaid: price },
    }),
    prisma.userInventory.create({
      data: { userId: session.user.id, itemId, isEquipped: false },
    }),
    prisma.plexstarTransaction.create({
      data: {
        userId: session.user.id,
        amount: -price,
        type: "SHOP_SPEND",
        refId: itemId,
        note: `Purchased: ${item.name}`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
