"use client";

import { useState, useRef } from "react";

type ShopItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  skinOverlay: string | null;
  isAvailable: boolean;
  createdAt: Date;
};

const CATEGORIES = [
  "HAT", "SHIRT", "PANTS", "SHOES", "FACE", "CAPE", "GEAR", "BUNDLE",
];

const CATEGORY_LABELS: Record<string, string> = {
  HAT: "Hat", SHIRT: "Shirt", PANTS: "Pants", SHOES: "Shoes",
  FACE: "Face", CAPE: "Cape", GEAR: "Gear", BUNDLE: "Bundle",
};

const emptyForm = {
  name: "",
  description: "",
  category: "HAT",
  price: "",
  isAvailable: true,
  skinOverlay: null as string | null,
};

export function ShopItemForm({ items: initialItems }: { items: ShopItem[] }) {
  const [items, setItems] = useState<ShopItem[]>(initialItems);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [overlayFilename, setOverlayFilename] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setOverlayFilename(null);
    setError(null);
    setSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startEdit(item: ShopItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price !== null ? String(item.price) : "",
      isAvailable: item.isAvailable,
      skinOverlay: null,
    });
    setOverlayFilename(item.skinOverlay ? "existing overlay" : null);
    setError(null);
    setSuccess(null);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/png")) {
      setError("Overlay must be a PNG file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, skinOverlay: reader.result as string }));
      setOverlayFilename(file.name);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    if (!form.name.trim()) { setError("Name is required."); return; }

    setLoading(true);
    try {
      const url = editingId
        ? "/api/admin/shop/update"
        : "/api/admin/shop/create";

      const body: Record<string, unknown> = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: form.price !== "" ? parseInt(form.price, 10) : null,
        isAvailable: form.isAvailable,
      };

      if (editingId) {
        body.id = editingId;
        if (form.skinOverlay !== null) {
          body.skinOverlay = form.skinOverlay;
        }
      } else {
        body.skinOverlay = form.skinOverlay;
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }

      if (editingId) {
        setItems((prev) => prev.map((i) => (i.id === editingId ? data.item : i)));
        setSuccess("Item updated.");
      } else {
        setItems((prev) => [data.item, ...prev]);
        setSuccess("Item created.");
      }
      resetForm();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this item? This will remove it from all user inventories.")) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/shop/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Delete failed."); return; }
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (editingId === id) resetForm();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full bg-[#0a0a0a] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] placeholder-[#6a6780] focus:outline-none focus:border-[#f97316]";

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-[#0f0e18] border border-[#2d2b3e] rounded-xl p-4 flex flex-col gap-3">
        <div className="text-[12px] font-medium text-[#e8e6f0]">
          {editingId ? "Edit item" : "Create item"}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">Name</label>
            <input
              className={inputClass}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Cowboy Hat"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">Category</label>
            <select
              className={inputClass}
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">Description</label>
          <textarea
            className={inputClass + " resize-none h-16"}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Short description shown in the shop"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">
              Price (Plexstars)
            </label>
            <input
              className={inputClass}
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              placeholder="Leave blank for free"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">
              Skin overlay PNG
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
              >
                {overlayFilename ? "Replace PNG" : "Upload PNG"}
              </button>
              {overlayFilename && (
                <span className="text-[10px] text-[#9490b0] truncate max-w-[120px]">
                  {overlayFilename}
                </span>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="isAvailable"
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
            className="accent-[#f97316]"
          />
          <label htmlFor="isAvailable" className="text-[12px] text-[#9490b0] cursor-pointer">
            Available in shop
          </label>
        </div>

        {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}
        {success && <div className="text-[11px] text-[#22c55e]">{success}</div>}

        <div className="flex gap-2">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {loading ? "Saving..." : editingId ? "Save changes" : "Create item"}
          </button>
          {editingId && (
            <button
              onClick={resetForm}
              className="text-[12px] text-[#9490b0] px-4 py-2 rounded-lg border border-[#2d2b3e] hover:text-[#e8e6f0]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center text-[12px] text-[#6a6780] py-6">
          No shop items yet.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <div
              key={item.id}
              className={`bg-[#16151f] border rounded-xl p-4 flex items-center justify-between gap-3 ${
                editingId === item.id ? "border-[#f97316]" : "border-[#2d2b3e]"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.skinOverlay && (
                  <img
                    src={item.skinOverlay}
                    alt=""
                    className="w-8 h-8 rounded border border-[#2d2b3e]"
                    style={{ imageRendering: "pixelated" }}
                  />
                )}
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#e8e6f0] truncate">
                    {item.name}
                  </div>
                  <div className="text-[10px] text-[#9490b0] flex items-center gap-2 mt-0.5">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    <span>·</span>
                    <span>{item.price !== null ? `✦ ${item.price}` : "Free"}</span>
                    {!item.isAvailable && (
                      <>
                        <span>·</span>
                        <span className="text-[#e24b4a]">Unavailable</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => startEdit(item)}
                  className="text-[11px] text-[#9490b0] hover:text-[#e8e6f0] px-3 py-1.5 rounded-lg border border-[#2d2b3e] hover:border-[#9490b0] transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-[11px] text-[#e24b4a] hover:text-white px-3 py-1.5 rounded-lg border border-[#e24b4a33] hover:bg-[#e24b4a] transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
