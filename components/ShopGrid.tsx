"use client";

import { useState } from "react";

type ShopItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  skinOverlay: string | null;
};

type Props = {
  items: ShopItem[];
  ownedItemIds: Set<string>;
  plexstarBalance: number;
};

const CATEGORIES = ["ALL", "HAT", "SHIRT", "PANTS", "SHOES", "FACE", "CAPE", "GEAR", "BUNDLE"];

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "All", HAT: "Hats", SHIRT: "Shirts", PANTS: "Pants", SHOES: "Shoes",
  FACE: "Faces", CAPE: "Capes", GEAR: "Gear", BUNDLE: "Bundles",
};

export function ShopGrid({ items, ownedItemIds: initialOwned, plexstarBalance: initialBalance }: Props) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [ownedItemIds, setOwnedItemIds] = useState<Set<string>>(initialOwned);
  const [balance, setBalance] = useState(initialBalance);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = activeCategory === "ALL"
    ? items
    : items.filter((i) => i.category === activeCategory);

  const availableCategories = CATEGORIES.filter(
    (c) => c === "ALL" || items.some((i) => i.category === c)
  );

  async function handleBuy(item: ShopItem) {
    setLoadingId(item.id);
    setErrorId(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/shop/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorId(item.id);
        setErrorMsg(data.error ?? "Purchase failed.");
        return;
      }
      setOwnedItemIds((prev) => new Set([...prev, item.id]));
      setBalance((prev) => prev - (item.price ?? 0));
    } catch {
      setErrorId(item.id);
      setErrorMsg("Something went wrong.");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-end mb-4">
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#f97316]">
          ✦ {balance.toLocaleString()} Plexstars
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-5">
        {availableCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-[11px] px-3 py-1.5 rounded-lg border transition-colors ${
              activeCategory === cat
                ? "bg-[#f97316] text-white border-[#f97316]"
                : "bg-[#16151f] text-[#9490b0] border-[#2d2b3e] hover:text-[#e8e6f0] hover:border-[#9490b0]"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center text-[12px] text-[#6a6780] py-12">
          No items in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((item) => {
            const owned = ownedItemIds.has(item.id);
            const isLoading = loadingId === item.id;
            const hasError = errorId === item.id;
            const free = item.price === null || item.price === 0;
            const canAfford = free || balance >= (item.price ?? 0);

            return (
              <div
                key={item.id}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-3 flex flex-col gap-3"
              >
                <div className="bg-[#0a0a0a] border border-[#2d2b3e] rounded-lg aspect-square flex items-center justify-center overflow-hidden">
                  {item.skinOverlay ? (
                    <img
                      src={item.skinOverlay}
                      alt={item.name}
                      className="w-full h-full object-contain"
                      style={{ imageRendering: "pixelated" }}
                    />
                  ) : (
                    <span className="text-[10px] text-[#6a6780]">No preview</span>
                  )}
                </div>

                <div>
                  <div className="text-[13px] font-medium text-[#e8e6f0] mb-0.5">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-[#9490b0] leading-relaxed">
                    {item.description}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 mt-auto">
                  <div className="text-[12px] font-medium text-[#f97316]">
                    {free ? "Free" : `✦ ${item.price}`}
                  </div>
                  {owned ? (
                    <div className="text-[11px] text-[#22c55e] px-3 py-1.5">
                      Owned
                    </div>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={isLoading || !canAfford}
                      className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "Buying..." : !canAfford ? "Can't afford" : "Buy"}
                    </button>
                  )}
                </div>

                {hasError && (
                  <div className="text-[10px] text-[#e24b4a]">{errorMsg}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
