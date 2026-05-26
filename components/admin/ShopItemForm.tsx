"use client";

import { useState, useRef, useEffect, useCallback } from "react";

type ShopItem = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number | null;
  skinOverlay: string | null;
  previewImage: string | null;
  isAvailable: boolean;
  releasedAt: Date | string | null;
  createdAt: Date;
};

const CATEGORIES = ["SKIN", "FACE"];

const CATEGORY_LABELS: Record<string, string> = {
  SKIN: "Skin",
  FACE: "Face",
};

function todayIso(): string {
  return new Date().toISOString().split("T")[0];
}

function toDateInput(val: Date | string | null): string {
  if (!val) return "";
  return new Date(val).toISOString().split("T")[0];
}

const emptyForm = {
  name: "",
  description: "",
  category: "SKIN",
  price: "",
  isAvailable: true,
  releasedAt: todayIso(),
  skinOverlay: null as string | null,
  previewImage: null as string | null,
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

type Region = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
};

const CATEGORY_REGIONS: Record<string, Region[]> = {
  FACE: [
    { label: "Face", x: 8, y: 8, w: 8, h: 8, color: "#44ff44" },
  ],
};

function hexToRgba(hex: string): [number, number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b, 255];
}

function drawOverlay(overlayCanvas: HTMLCanvasElement, category: string) {
  const ctx = overlayCanvas.getContext("2d")!;
  ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= CANVAS_W; x++) {
    ctx.beginPath();
    ctx.moveTo(x * PIXEL_SIZE, 0);
    ctx.lineTo(x * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= CANVAS_H; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * PIXEL_SIZE);
    ctx.lineTo(CANVAS_W * PIXEL_SIZE, y * PIXEL_SIZE);
    ctx.stroke();
  }

  const regions = CATEGORY_REGIONS[category] ?? [];
  for (const region of regions) {
    const rx = region.x * PIXEL_SIZE;
    const ry = region.y * PIXEL_SIZE;
    const rw = region.w * PIXEL_SIZE;
    const rh = region.h * PIXEL_SIZE;

    ctx.fillStyle = region.color + "22";
    ctx.fillRect(rx, ry, rw, rh);

    ctx.strokeStyle = region.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 0.75, ry + 0.75, rw - 1.5, rh - 1.5);

    ctx.fillStyle = region.color;
    ctx.font = "bold 8px monospace";
    ctx.fillText(region.label, rx + 2, ry + 9);
  }
}

function PixelEditor({
  initialDataUrl,
  category,
  onUse,
  onCancel,
}: {
  initialDataUrl: string | null;
  category: string;
  onUse: (dataUrl: string) => void;
  onCancel: () => void;
}) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool]           = useState<Tool>("pencil");
  const [color, setColor]         = useState("#ff4444");
  const [isDrawing, setIsDrawing] = useState(false);

  const getCtx = useCallback(() => {
    return canvasRef.current?.getContext("2d") ?? null;
  }, []);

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

  useEffect(() => {
    if (overlayRef.current) drawOverlay(overlayRef.current, category);
  }, [category]);

  function getPixelCoords(e: React.MouseEvent<HTMLCanvasElement>): [number, number] {
    const canvas = overlayRef.current!;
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
    const px = startX * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
    const py = startY * PIXEL_SIZE + Math.floor(PIXEL_SIZE / 2);
    const idx = (py * CANVAS_W * PIXEL_SIZE + px) * 4;
    const targetR = data[idx], targetG = data[idx + 1], targetB = data[idx + 2], targetA = data[idx + 3];
    const [fillR, fillG, fillB, fillA] = hexToRgba(color);
    if (targetR === fillR && targetG === fillG && targetB === fillB && targetA === fillA) return;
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
      if (data[sidx] !== targetR || data[sidx+1] !== targetG || data[sidx+2] !== targetB || data[sidx+3] !== targetA) continue;
      for (let dy = 0; dy < PIXEL_SIZE; dy++) {
        for (let dx = 0; dx < PIXEL_SIZE; dx++) {
          const fidx = ((cy * PIXEL_SIZE + dy) * CANVAS_W * PIXEL_SIZE + (cx * PIXEL_SIZE + dx)) * 4;
          data[fidx] = fillR; data[fidx+1] = fillG; data[fidx+2] = fillB; data[fidx+3] = fillA;
        }
      }
      stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);
    }
    ctx.putImageData(imageData, 0, 0);
  }

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    setIsDrawing(true);
    const [x, y] = getPixelCoords(e);
    if (tool === "fill") floodFill(x, y);
    else paintPixel(x, y);
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!isDrawing || tool === "fill") return;
    const [x, y] = getPixelCoords(e);
    paintPixel(x, y);
  }

  function handleMouseUp() { setIsDrawing(false); }

  function handleClear() {
    const ctx = getCtx();
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W * PIXEL_SIZE, CANVAS_H * PIXEL_SIZE);
  }

  function handleUse() {
    const canvas = canvasRef.current;
    if (!canvas) return;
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

  const W = CANVAS_W * PIXEL_SIZE;
  const H = CANVAS_H * PIXEL_SIZE;

  return (
    <div className="flex flex-col gap-3 mt-2">
      <div className="flex items-center gap-2 flex-wrap">
        <button className={toolClass("pencil")} onClick={() => setTool("pencil")}>Pencil</button>
        <button className={toolClass("eraser")} onClick={() => setTool("eraser")}>Eraser</button>
        <button className={toolClass("fill")}   onClick={() => setTool("fill")}>Fill</button>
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
            style={{ backgroundColor: c, borderColor: color === c ? "#f97316" : "#2d2b3e" }}
          />
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="relative inline-block" style={{ width: W, height: H }}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="absolute top-0 left-0 border border-[#2d2b3e] rounded-lg"
            style={{ imageRendering: "pixelated" }}
          />
          <canvas
            ref={overlayRef}
            width={W}
            height={H}
            className="absolute top-0 left-0 rounded-lg cursor-crosshair"
            style={{ imageRendering: "pixelated" }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={handleUse} className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg">
          Use this image
        </button>
        <button onClick={onCancel} className="text-[12px] text-[#9490b0] px-4 py-2 rounded-lg border border-[#2d2b3e] hover:text-[#e8e6f0]">
          Cancel
        </button>
      </div>
    </div>
  );
}

export function ShopItemForm({ items: initialItems }: { items: ShopItem[] }) {
  const [items, setItems]         = useState<ShopItem[]>(initialItems);
  const [form, setForm]           = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [overlayFilename, setOverlayFilename]       = useState<string | null>(null);
  const [previewFilename, setPreviewFilename]       = useState<string | null>(null);
  const [showDesigner, setShowDesigner]             = useState(false);
  const [designerInitial, setDesignerInitial]       = useState<string | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [success, setSuccess]     = useState<string | null>(null);
  const fileInputRef      = useRef<HTMLInputElement>(null);
  const previewInputRef   = useRef<HTMLInputElement>(null);
  const skinOverlayRef    = useRef<string | null>(null);
  const previewImageRef   = useRef<string | null>(null);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setOverlayFilename(null);
    setPreviewFilename(null);
    setShowDesigner(false);
    setDesignerInitial(null);
    setError(null);
    setSuccess(null);
    skinOverlayRef.current = null;
    previewImageRef.current = null;
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (previewInputRef.current) previewInputRef.current.value = "";
  }

  function startEdit(item: ShopItem) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price !== null ? String(item.price) : "",
      isAvailable: item.isAvailable,
      releasedAt: toDateInput(item.releasedAt),
      skinOverlay: null,
      previewImage: null,
    });
    setOverlayFilename(item.skinOverlay ? "existing overlay" : null);
    setPreviewFilename(item.previewImage ? "existing preview" : null);
    setShowDesigner(false);
    setDesignerInitial(null);
    skinOverlayRef.current = null;
    previewImageRef.current = null;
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
      const result = reader.result as string;
      setForm((f) => ({ ...f, skinOverlay: result }));
      skinOverlayRef.current = result;
      setOverlayFilename(file.name);
      setShowDesigner(false);
    };
    reader.readAsDataURL(file);
  }

  function handlePreviewFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Preview must be an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setForm((f) => ({ ...f, previewImage: result }));
      previewImageRef.current = result;
      setPreviewFilename(file.name);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    if (!form.name.trim()) { setError("Name is required."); return; }

    setLoading(true);
    try {
      const url = editingId ? "/api/admin/shop/update" : "/api/admin/shop/create";

      const body: Record<string, unknown> = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: form.price !== "" ? parseInt(form.price, 10) : null,
        isAvailable: form.isAvailable,
        releasedAt: form.releasedAt ? new Date(form.releasedAt).toISOString() : null,
      };

      if (editingId) {
        body.id = editingId;
        if (skinOverlayRef.current !== null) body.skinOverlay = skinOverlayRef.current;
        if (previewImageRef.current !== null) body.previewImage = previewImageRef.current;
      } else {
        body.skinOverlay = skinOverlayRef.current;
        body.previewImage = previewImageRef.current;
      }

      const res  = await fetch(url, {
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
      const res  = await fetch("/api/admin/shop/delete", {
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
              placeholder="e.g. Classic Skin"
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
            <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">Date added</label>
            <input
              className={inputClass}
              type="date"
              value={form.releasedAt}
              onChange={(e) => setForm((f) => ({ ...f, releasedAt: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">
            Preview image <span className="text-[#6a6780] normal-case">(shown in shop -- use an in-game screenshot)</span>
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => previewInputRef.current?.click()}
              className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
            >
              {previewFilename ? "Replace preview" : "Upload preview"}
            </button>
            {previewFilename && (
              <span className="text-[10px] text-[#9490b0] truncate max-w-[160px]">{previewFilename}</span>
            )}
            {previewImageRef.current && (
              <span className="text-[10px] text-[#22c55e]">Image set</span>
            )}
            <input
              ref={previewInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePreviewFileChange}
            />
          </div>
          {(previewImageRef.current ?? (editingId ? items.find((i) => i.id === editingId)?.previewImage : null)) && (
            <img
              src={previewImageRef.current ?? items.find((i) => i.id === editingId)?.previewImage ?? ""}
              alt="Preview"
              className="mt-1 rounded-lg border border-[#2d2b3e] w-full max-w-xs object-cover"
            />
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-[#6a6780] uppercase tracking-widest">
            {form.category === "FACE" ? "Face overlay PNG" : "Skin PNG"} <span className="text-[#6a6780] normal-case">(the actual skin data)</span>
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
            >
              {overlayFilename ? "Replace PNG" : "Upload PNG"}
            </button>
            {form.category === "FACE" && (
              <button
                onClick={() => openDesigner(skinOverlayRef.current ?? existingOverlay)}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] hover:border-[#f97316] hover:text-[#e8e6f0] transition-colors"
              >
                {showDesigner ? "Hide designer" : "Draw"}
              </button>
            )}
            {overlayFilename && !showDesigner && (
              <span className="text-[10px] text-[#9490b0] truncate max-w-[120px]">
                {overlayFilename}
              </span>
            )}
            {skinOverlayRef.current && !showDesigner && (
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

        {showDesigner && form.category === "FACE" && (
          <PixelEditor
            initialDataUrl={designerInitial}
            category={form.category}
            onUse={(dataUrl) => {
              setForm((f) => ({ ...f, skinOverlay: dataUrl }));
              skinOverlayRef.current = dataUrl;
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

        {error   && <div className="text-[11px] text-[#e24b4a]">{error}</div>}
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
        <div className="text-center text-[12px] text-[#6a6780] py-6">No shop items yet.</div>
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
                {item.previewImage ? (
                  <img
                    src={item.previewImage}
                    alt=""
                    className="w-10 h-10 rounded border border-[#2d2b3e] object-cover flex-shrink-0"
                  />
                ) : item.skinOverlay ? (
                  <img
                    src={item.skinOverlay}
                    alt=""
                    className="w-10 h-8 rounded border border-[#2d2b3e] flex-shrink-0"
                    style={{ imageRendering: "pixelated" }}
                  />
                ) : null}
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#e8e6f0] truncate">{item.name}</div>
                  <div className="text-[10px] text-[#9490b0] flex items-center gap-2 mt-0.5 flex-wrap">
                    <span>{CATEGORY_LABELS[item.category] ?? item.category}</span>
                    <span>·</span>
                    <span>{item.price !== null ? `✦ ${item.price}` : "Free"}</span>
                    {item.releasedAt && (
                      <><span>·</span><span>{new Date(item.releasedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></>
                    )}
                    {!item.isAvailable && (
                      <><span>·</span><span className="text-[#e24b4a]">Unavailable</span></>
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