import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ShopPage() {
  const session = await auth();

  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { plexstarBalance: true },
      })
    : null;

  const categories = ["All", "Hats", "Shirts", "Accessories", "Limited"];

  const items = [
    { name: "Wizard Hat", category: "HAT", icon: "🪄", price: 800, bg: "#1c0e2a", color: "#7f77dd" },
    { name: "Space Helmet", category: "HAT", icon: "🪖", price: 1200, bg: "#0e1a2a", color: "#378add" },
    { name: "Flame Shirt", category: "SHIRT", icon: "🔥", price: 650, bg: "#2a1010", color: "#e24b4a" },
    { name: "Forest Cape", category: "ACCESSORY", icon: "🍃", price: 900, bg: "#041e16", color: "#1d9e75" },
    { name: "Shades", category: "ACCESSORY", icon: "😎", price: 400, bg: "#1c1200", color: "#f97316" },
    { name: "Wizard Set", category: "BUNDLE", icon: "✨", price: 1800, bg: "#0e0c20", color: "#7f77dd", bundle: true, originalPrice: 2200 },
  ];

  const limitedItems = [
    { name: "Crimson Crown", icon: "👑", currentBid: 2400, bids: 8, timeLeft: "2h 34m", color: "#e24b4a", bg: "#1c0a0a" },
    { name: "Galaxy Wings", icon: "🌌", currentBid: 5800, bids: 24, timeLeft: "47m", color: "#7f77dd", bg: "#0e0c20" },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-[16px] font-medium text-[#e8e6f0] mb-0.5">Shop</h1>
          <p className="text-[11px] text-[#9490b0]">Cosmetics only · Official Plextoria items</p>
        </div>
        <Link
          href="/wallet"
          className="bg-[#2d1a0a] border border-[#f9731640] rounded-lg px-3 py-2 text-center"
        >
          <div className="text-[9px] text-[#9490b0] uppercase tracking-wide mb-0.5">Balance</div>
          <div className="text-[14px] font-medium text-[#f97316]">
            ✦ {user?.plexstarBalance ?? 0}
          </div>
        </Link>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat, i) => (
          <button
            key={cat}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              i === 0
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {cat}
            {cat === "Limited" && (
              <span className="ml-1 bg-[#e24b4a] text-white text-[8px] px-1 py-0.5 rounded">
                2
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Regular items */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {items.map((item) => (
          <div
            key={item.name}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden text-center pb-3"
            style={item.bundle ? { borderColor: "#f9731640" } : {}}
          >
            {item.bundle && (
              <div className="bg-[#f97316] text-white text-[8px] px-2 py-0.5 text-right">
                BUNDLE
              </div>
            )}
            <div
              className="h-20 flex items-center justify-center text-3xl"
              style={{ background: item.bg, color: item.color }}
            >
              {item.icon}
            </div>
            <div className="text-[11px] font-medium text-[#e8e6f0] mt-2 mb-1 px-2">
              {item.name}
            </div>
            <div className="text-[12px] font-medium text-[#f97316] mb-2">
              ✦ {item.price.toLocaleString()}
              {item.bundle && (
                <span className="text-[9px] text-[#9490b0] line-through ml-1">
                  {item.originalPrice}
                </span>
              )}
            </div>
            <button className="bg-[#f97316] text-white text-[10px] font-medium px-3 py-1 rounded-lg">
              Buy
            </button>
          </div>
        ))}
      </div>

      {/* Limited items */}
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">
        Limited auctions
      </div>
      <div className="bg-[#200e0e] border border-[#e24b4a33] rounded-lg px-3 py-2 mb-3 text-[11px] text-[#b0adc8]">
        🕐 Limited items are auctioned to the highest bidder. Once the timer ends, the item goes to the top bid.
      </div>
      <div className="grid grid-cols-2 gap-3">
        {limitedItems.map((item) => (
          <div
            key={item.name}
            className="bg-[#16151f] rounded-xl overflow-hidden text-center pb-3 border"
            style={{ borderColor: item.color + "55" }}
          >
            <div
              className="text-white text-[9px] py-1.5 text-center w-full"
              style={{ background: item.color }}
            >
              🕐 {item.timeLeft} left
            </div>
            <div
              className="h-20 flex items-center justify-center text-3xl mt-1"
              style={{ background: item.bg, color: item.color }}
            >
              {item.icon}
            </div>
            <div className="text-[11px] font-medium text-[#e8e6f0] mt-2 mb-0.5 px-2">
              {item.name}
            </div>
            <div className="text-[9px] text-[#9490b0] mb-1">Current bid</div>
            <div className="text-[12px] font-medium text-[#f97316] mb-0.5">
              ✦ {item.currentBid.toLocaleString()}
            </div>
            <div className="text-[9px] text-[#9490b0] mb-2">{item.bids} bids</div>
            <button
              className="text-white text-[10px] font-medium px-4 py-1 rounded-lg"
              style={{ background: item.color }}
            >
              Place bid
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
