"use client";

import { useState, useRef, useEffect, useCallback } from "react";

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

const CANVAS_W = 64;
const CANVAS_H = 32;
const PIXEL_SIZE = 10;

const PALETTE = [
  "#000000", "#ffffff", "#ff4444", "#ff8800", "#ffdd00", "#44ff44",
  "#44ddff", "#4499ff", "#ff44cc", "#cc66ff", "#884400", "#888888",
  "#ffccaa", "#aaffcc", "#ffaacc", "#ccaaff",
];

type Tool = "pencil" | "eraser" | "fill";

function hexToRgba(hex: string): [number, number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b, 255];
}

function PixelEditor({
  initialDataUrl,
  onUse,
  onCancel,
}: {
  initialDataUrl: string | null;
  onUse: (dataUrl: string) => void;
  onCancel: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState("#ff4444");
  const [isDrawing, setIsDrawing] = useState(false);

  const getCtx = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d");
  }, []);

  // Initialize canvas
  useEffect(() => {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, CANVAS_W * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);
      };
      img.src = initialDataUrl;
    }
  }, [initialDataUrl, getCtx]);

  function drawCheckerboard(ctx: CanvasRenderingContext2D) {
    const size = PIXEL_SIZE;
    for (let y = 0; y < CANVAS_H; y++) {
      for (let x = 0; x < CANVAS_W; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#2d2b3e" : "#1a1825";
        ctx.fillRect(x * size, y * size, size, size);
      }
    }
  }

  function getPixelCoords(e: React.MouseEvent<HTMLCanvasElement>): [number, number] {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / PIXEL_SIZE);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / PIXEL_SIZE);
    return [
      Math.max(0, Math.min(CANVAS_W - 1, x)),
      Math.max(0, Math.min(CANVAS_H - 1, y)),
    ];
  }

  function paintPixel(x: number, y: number) {
    const ctx = getCtx();
    if (!ctx) return;
    if (tool === "eraser") {
      ctx.clearRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
      // Redraw checkerboard for this pixel
      ctx.fillStyle = (x + y) % 2 === 0 ? "#2d2b3e" : "#1a1825";
      ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(x * PIXEL_SIZE, y * PIXEL_SIZE, PIXEL_SIZE, PIXEL_SIZE);
    }
  }

  function floodFill(startX: number, startY: number) {
    const ctx = getCtx();
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, CANVAS_W * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);
    const data = imageData.data;

    const px = (startX * PIXEL_SIZE) + Math.floor(PIXEL_SIZE / 2);
    const py = (startY * PIXEL_SIZE) + Math.floor(PIXEL_SIZE / 2);
    const idx = (py * CANVAS_W * PIXEL_SIZE + px) * 4;

    const targetR = data[idx];
    const targetG = data[idx + 1];
    const targetB = data[idx + 2];
    const targetA = data[idx + 3];

    const [fillR, fillG, fillB, fillA] = hexToRgba(color);

    if (
      targetR === fillR && targetG === fillG &&
      targetB === fillB && targetA === fillA
    ) return;

    const stack: [number, number][] = [[startX, startY]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [cx, cy] = stack.pop()!;
      if (cx < 0 || cx >= CANVAS_W || cy < 0 || cy >= CANVAS_H) continue;
      const key = `${cx},${cy}`;
      if (visited.has(key)) continue;
      visited.add(key);

      const spx = cx * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
      const spy = cy * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
      const sidx = (spy * CANVAS_W * PIXEL_SIZE + spx) * 4;

      if (
        data[sidx] !== targetR || data[sidx + 1] !== targetG ||
        data[sidx + 2] !== targetB || data[sidx + 3] !== targetA
      ) continue;

      // Fill this pixel
      for (let dy = 0; dy < PIXEL_SIZE; dy++) {
        for (let dx = 0; dx < PIXEL_SIZE; dx++) {
          const fidx = ((cy * PIXEL_SIZE + dy) * CANVAS_W * PIXEL_SIZE + (cx * PIXEL_SIZE + dx)) * 4;
          data[fidx]     = fillR;
          data[fidx + 1] = fillG;
          data[fidx + 2] = fillB;
          data[fidx + 3] = fillA;
        }
      }

      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    setIsDrawing(true);
    const [x, y] = getPixelCoords(e);
    if (tool === "fill") {
      floodFill(x, y);
    } else {
      paintPixel(x, y);
    }
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing || tool === "fill") return;
    const [x, y] = getPixelCoords(e);
    paintPixel(x, y);
  }

  function handleMouseUp() {
    setIsDrawing(false);
  }

  function handleClear() {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);
    drawCheckerboard(ctx);
  }

  function handleUse() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Export at 64x32
    const offscreen = document.createElement("canvas");
    offscreen.width = CANVAS_W;
    offscreen.height = CANVAS_H;
    const offCtx = offscreen.getContext("2d")!;
    offCtx.imageSmoothingEnabled = false;
    offCtx.drawImage(canvas, 0, 0, CANVAS_W, CANVAS_H);
    onUse(offscreen.toDataURL("image/png"));
  }

  const toolClass = (t: Tool) =>
    `text-[11px] px-3 py-1.5 rounded-lg border transition-colors ${
      tool === t
        ? "bg-[#f97316] text-white border-[#f97316]"
        : "bg-[#0a0a0a] text-[#9490b0] border-[#2d2b3e] hover:text-[#e8e6f0]"
    }`;

  return (
    <div className="flex flex-col gap-3 mt-2">
      <div className="flex items-center gap-2 flex-wrap">
        <button className={toolClass("pencil")} onClick={() => setTool("pencil")}>Pencil</button>
        <button className={toolClass("eraser")} onClick={() => setTool("eraser")}>Eraser</button>
        <button className={toolClass("fill")} onClick={() => setTool("fill")}>Fill</button>
        <div className="flex items-center gap-2 ml-2">
          <span className="text-[10px] text-[#6a6780]">Color</span>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-7 h-7 rounded cursor-pointer border border-[#2d2b3e] bg-transparent"
          />
        </div>
        <button
          onClick={handleClear}
          className="text-[11px] px-3 py-1.5 rounded-lg border border-[#e24b4a33] text-[#e24b4a] hover:bg-[#e24b4a] hover:text-white transition-colors ml-auto"
        >
          Clear
        </button>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {PALETTE.map((c) => (
          <button
            key={c}
            onClick={() => { setColor(c); setTool("pencil"); }}
            className="w-6 h-6 rounded border-2 transition-all"
            style={{
              backgroundColor: c,
              borderColor: color === c ? "#f97316" : "#2d2b3e",
            }}
          />
        ))}
      </div>

      <div className="overflow-x-auto">
        <canvas
          ref={canvasRef}
          width={CANVAS_W * PIXEL_SIZE}
          height={CANVAS_H * PIXEL_SIZE}
          className="border border-[#2d2b3e] rounded-lg cursor-crosshair"
          style={{ imageRendering: "pixelated" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleUse}
          className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg"
        >
          Use this image
        </button>
        <button
          onClick={onCancel}
          className="text-[12px] text-[#9490b0] px-4 py-2 rounded-lg border border-[#2d2b3e] hover:text-[#e8e6f0]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export function ShopItemForm({ items: initialItems }: { items: ShopItem[] }) {
  const [items, setItems] = useState<ShopItem[]>(initialItems);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [overlayFilename, setOverlayFilename] = useState<string | null>(null);
  const [showDesigner, setShowDesigner] = useState(false);
  const [designerInitial, setDesignerInitial] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setOverlayFilename(null);
    setShowDesigner(false);
    setDesignerInitial(null);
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
    setShowDesigner(false);
    setDesignerInitial(null);
    setError(null);
    setSuccess(null);
  }

  function openDesigner(existingOverlay: string | null) {
    setDesignerInitial(existingOverlay);
    setShowDesigner(true);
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
      setShowDesigner(false);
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

  // Find existing overlay for current editing item
  const existingOverlay = editingId
    ? (items.find((i) => i.id === editingId)?.skinOverlay ?? null)
    : null;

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
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
              >
                {overlayFilename ? "Replace PNG" : "Upload PNG"}
              </button>
              <button
                onClick={() => openDesigner(form.skinOverlay ?? existingOverlay)}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
              >
                {showDesigner ? "Hide designer" : "Draw"}
              </button>
              {overlayFilename && !showDesigner && (
                <span className="text-[10px] text-[#9490b0] truncate max-w-[120px]">
                  {overlayFilename}
                </span>
              )}
              {form.skinOverlay && !showDesigner && (
                <span className="text-[10px] text-[#22c55e]">Image set</span>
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

        {showDesigner && (
          <PixelEditor
            initialDataUrl={designerInitial}
            onUse={(dataUrl) => {
              setForm((f) => ({ ...f, skinOverlay: dataUrl }));
              setOverlayFilename("drawn image");
              setShowDesigner(false);
            }}
            onCancel={() => setShowDesigner(false)}
          />
        )}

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
