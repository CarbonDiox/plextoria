"use client";

import { useState } from "react";

type ShopItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  skinOverlay: string | null;
  previewImage: string | null;
  releasedAt: Date | string | null;
};

type Props = {
  items: ShopItem[];
  ownedItemIds: Set<string>;
  plexstarBalance: number;
};

const CATEGORIES = ["ALL", "SKIN", "FACE"];

const CATEGORY_LABELS: Record<string, string> = {
  ALL: "All", SKIN: "Skins", FACE: "Faces",
};

const CATEGORY_ICONS: Record<string, string> = {
  SKIN: "🧍", FACE: "😶",
};

function formatReleasedAt(dateStr: Date | string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ShopGrid({ items, ownedItemIds: initialOwned, plexstarBalance: initialBalance }: Props) {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [ownedItemIds, setOwnedItemIds]     = useState<Set<string>>(initialOwned);
  const [balance, setBalance]               = useState(initialBalance);
  const [loadingId, setLoadingId]           = useState<string | null>(null);
  const [errorId, setErrorId]               = useState<string | null>(null);
  const [errorMsg, setErrorMsg]             = useState<string | null>(null);
  const [selectedItem, setSelectedItem]     = useState<ShopItem | null>(null);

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
      const res  = await fetch("/api/shop/buy", {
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
      {selectedItem && (
        /* Backdrop: scrollable, closes on click */
        <div
          className="fixed inset-0 z-50 bg-black/70 overflow-y-auto"
          onClick={() => setSelectedItem(null)}
        >
          {/* Inner wrapper: centers modal when viewport is tall, scrolls when short */}
          <div className="flex min-h-full items-center justify-center px-4 py-6">
            <div
              className="bg-[#16151f] border border-[#2d2b3e] rounded-2xl p-6 w-full max-w-sm flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[15px] font-medium text-[#e8e6f0]">{selectedItem.name}</div>
                  <div className="text-[11px] text-[#9490b0] mt-0.5">
                    {CATEGORY_LABELS[selectedItem.category] ?? selectedItem.category}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="text-[#6a6780] hover:text-[#e8e6f0] text-[18px] leading-none mt-0.5"
                >
                  ×
                </button>
              </div>

              <div className="bg-[#0a0a0a] border border-[#2d2b3e] rounded-xl flex items-center justify-center overflow-hidden">
                {selectedItem.previewImage ? (
                  <img
                    src={selectedItem.previewImage}
                    alt={selectedItem.name}
                    className="w-full h-auto object-contain"
                  />
                ) : (
                  <span className="text-4xl p-6">{CATEGORY_ICONS[selectedItem.category] ?? "🎮"}</span>
                )}
              </div>

              <div className="text-[12px] text-[#9490b0] leading-relaxed">{selectedItem.description}</div>

              {selectedItem.releasedAt && (
                <div className="text-[11px] text-[#6a6780]">
                  Added {formatReleasedAt(selectedItem.releasedAt)}
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div className="text-[14px] font-medium text-[#f97316]">
                  {selectedItem.price === null || selectedItem.price === 0 ? "Free" : `✦ ${selectedItem.price}`}
                </div>
                {ownedItemIds.has(selectedItem.id) ? (
                  <div className="text-[12px] text-[#22c55e]">Owned</div>
                ) : (
                  <button
                    onClick={() => handleBuy(selectedItem)}
                    disabled={
                      loadingId === selectedItem.id ||
                      (selectedItem.price !== null && selectedItem.price > 0 && balance < selectedItem.price)
                    }
                    className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingId === selectedItem.id ? "Buying..." :
                      selectedItem.price !== null && selectedItem.price > 0 && balance < selectedItem.price
                      ? "Can't afford" : "Buy"}
                  </button>
                )}
              </div>

              {errorId === selectedItem.id && errorMsg && (
                <div className="text-[11px] text-[#e24b4a]">{errorMsg}</div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end mb-4">
        <a href="/wallet" className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#f97316] hover:border-[#f97316] transition-colors">
          ✦ {balance.toLocaleString()} Plexstars
        </a>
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
        <div className="text-center text-[12px] text-[#6a6780] py-12">No items in this category yet.</div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {filtered.map((item) => {
            const owned     = ownedItemIds.has(item.id);
            const free      = item.price === null || item.price === 0;
            const canAfford = free || balance >= (item.price ?? 0);
            const icon      = CATEGORY_ICONS[item.category] ?? "🎮";

            return (
              <div
                key={item.id}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-[#9490b0] transition-colors"
                onClick={() => setSelectedItem(item)}
              >
                <div className="bg-[#0a0a0a] w-full aspect-[3/4] flex items-center justify-center overflow-hidden">
                  {item.previewImage ? (
                    <img
                      src={item.previewImage}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl">{icon}</span>
                  )}
                </div>
                <div className="p-2 flex flex-col gap-1">
                  <div className="text-[12px] font-medium text-[#e8e6f0] truncate">{item.name}</div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="text-[11px] font-medium text-[#f97316]">
                      {free ? "Free" : `✦ ${item.price}`}
                    </div>
                    {owned ? (
                      <div className="text-[10px] text-[#22c55e]">Owned</div>
                    ) : (
                      <div className={`text-[10px] font-medium ${canAfford ? "text-[#9490b0]" : "text-[#6a6780]"}`}>
                        {canAfford ? "Tap to view" : "Can't afford"}
                      </div>
                    )}
                  </div>
                  {item.releasedAt && (
                    <div className="text-[10px] text-[#6a6780]">
                      {formatReleasedAt(item.releasedAt)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
