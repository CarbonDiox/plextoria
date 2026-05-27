import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ShopGrid } from "@/components/ShopGrid";

export default async function ShopPage() {
  const session = await auth();

  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          plexstarBalance: true,
          inventory: { select: { itemId: true } },
        },
      })
    : null;

  const items = await prisma.shopItem.findMany({
    where: { isAvailable: true, isLimited: false },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      description: true,
      category: true,
      price: true,
      skinOverlay: true,
      previewImage: true,
      releasedAt: true,
    },
  });

  const ownedItemIds = new Set((user?.inventory ?? []).map((i) => i.itemId));
  const balance = user?.plexstarBalance ?? 0;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0] mb-0.5">Shop</h1>
        <p className="text-[11px] text-[#9490b0]">Cosmetics only · Official Plextoria items</p>
      </div>

      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl px-4 py-3 mb-6 text-[11px] text-[#9490b0] leading-relaxed">
        We&apos;re building Plextoria without profit in mind. All purchases are purely cosmetic and do not give any in-game advantage. If you enjoy Plextoria and want to support our development, any purchase is appreciated. ✦
      </div>

      {items.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-8 text-center text-[12px] text-[#6a6780]">
          No items in the shop yet. Check back soon.
        </div>
      ) : (
        <ShopGrid
          items={items}
          ownedItemIds={ownedItemIds}
          plexstarBalance={balance}
        />
      )}

      {/* Limited auctions -- placeholder until auction system is built */}
      <div className="mt-8">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Limited auctions
        </div>
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
          Auctions coming soon.
        </div>
      </div>
    </div>
  );
}