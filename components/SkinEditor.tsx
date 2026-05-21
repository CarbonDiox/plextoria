"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

const W = 64, H = 64, ZOOM = 6;

type RGBA = [number, number, number, number];
type Tool = "pencil" | "eraser" | "fill" | "eyedropper";
type Category = "Faces" | "Shirts" | "Pants" | "Shoes" | "Hats" | "Capes" | "Gear";

const CATEGORIES: Category[] = ["Faces", "Shirts", "Pants", "Shoes", "Hats", "Capes", "Gear"];

const isLocked = (x: number, y: number) =>
  (x >= 8 && x < 16 && y >= 8 && y < 16) || y >= 16;

const hexToRgba = (hex: string): RGBA => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
  255,
];

const rgbaToHex = ([r, g, b, a]: RGBA): string =>
  a === 0
    ? "#000000"
    : "#" + [r, g, b].map(c => c.toString(16).padStart(2, "0")).join("");

function floodFill(pixels: RGBA[], x: number, y: number, fill: RGBA): RGBA[] {
  const np = pixels.map(p => [...p] as RGBA);
  const [tr, tg, tb, ta] = np[y * W + x];
  const [fr, fg, fb, fa] = fill;
  if (tr === fr && tg === fg && tb === fb && ta === fa) return np;
  const q: number[][] = [[x, y]];
  while (q.length) {
    const [cx, cy] = q.pop()!;
    if (cx < 0 || cx >= W || cy < 0 || cy >= H || isLocked(cx, cy)) continue;
    const [r, g, b, a] = np[cy * W + cx];
    if (r !== tr || g !== tg || b !== tb || a !== ta) continue;
    np[cy * W + cx] = [fr, fg, fb, fa];
    q.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  return np;
}

function initPixels(): RGBA[] {
  const p: RGBA[] = Array.from({ length: W * H }, () => [0, 0, 0, 0] as RGBA);
  const fill = (x1: number, y1: number, x2: number, y2: number, c: RGBA) => {
    for (let y = y1; y < y2; y++)
      for (let x = x1; x < x2; x++) p[y * W + x] = [...c] as RGBA;
  };
  const Y: RGBA = [245, 201, 24, 255];
  const BL: RGBA = [30, 107, 184, 255];
  const GR: RGBA = [125, 178, 52, 255];
  const BK: RGBA = [26, 26, 26, 255];
  const WH: RGBA = [255, 255, 255, 255];
  const CR: RGBA = [237, 230, 200, 255];
  const RD: RGBA = [204, 34, 0, 255];

  fill(0, 0, 32, 16, Y);
  fill(32, 0, 64, 16, Y);
  // face smiley
  fill(10, 10, 12, 12, BK); fill(13, 10, 15, 12, BK);
  p[10 * W + 10] = [...WH] as RGBA; p[10 * W + 13] = [...WH] as RGBA;
  p[13 * W + 10] = [...BK] as RGBA; p[14 * W + 11] = [...BK] as RGBA;
  p[14 * W + 12] = [...BK] as RGBA; p[14 * W + 13] = [...BK] as RGBA;
  p[14 * W + 14] = [...BK] as RGBA; p[13 * W + 15] = [...BK] as RGBA;
  // torso
  fill(16, 20, 36, 32, BL);
  fill(22, 22, 26, 27, RD);
  [[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,0,0],[1,0,0,0]].forEach((row, dy) =>
    row.forEach((px, dx) => { if (px) p[(22 + dy) * W + (22 + dx)] = [...CR] as RGBA; })
  );
  fill(28, 20, 44, 32, BL);
  // arms
  fill(40, 20, 48, 32, Y); fill(32, 52, 40, 64, Y);
  fill(44, 20, 48, 32, Y); fill(48, 20, 56, 32, Y);
  // legs
  fill(0, 20, 16, 32, GR); fill(16, 52, 28, 64, GR);
  return p;
}

const N = null, K = "#1a1a1a", W2 = "#ffffff";
type FP = string | null;

const FACES: { name: string; px: FP[] }[] = [
  {
    name: "Noob", px: [
      N,N,N,N,N,N,N,N, N,N,K,K,N,K,K,N, N,N,K,W2,N,K,W2,N, N,N,N,N,N,N,N,N,
      N,N,N,N,N,N,N,N, N,K,N,N,N,N,N,K, N,N,K,K,K,K,N,N, N,N,N,N,N,N,N,N,
    ]
  },
  {
    name: "Grin", px: [
      N,N,N,N,N,N,N,N, N,K,K,N,N,K,K,N, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
      N,K,N,N,N,N,N,K, N,K,K,K,K,K,K,K, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
    ]
  },
  {
    name: "Stern", px: [
      N,N,N,N,N,N,N,N, N,K,K,K,N,K,K,K, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
      N,N,N,N,N,N,N,N, N,N,K,K,K,K,N,N, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
    ]
  },
  {
    name: "Wink", px: [
      N,N,N,N,N,N,N,N, N,N,K,N,N,K,K,N, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
      N,N,N,N,N,N,N,N, N,K,N,N,N,N,N,K, N,N,K,K,K,K,N,N, N,N,N,N,N,N,N,N,
    ]
  },
  {
    name: "Sad", px: [
      N,N,N,N,N,N,N,N, N,N,K,K,N,K,K,N, N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N,
      N,N,N,N,N,N,N,N, N,N,K,K,K,K,N,N, N,K,N,N,N,N,N,K, N,N,N,N,N,N,N,N,
    ]
  },
  {
    name: "Cool", px: [
      N,N,N,N,N,N,N,N, N,K,K,K,N,K,K,K, N,K,N,K,N,K,N,K, N,K,K,K,N,K,K,K,
      N,N,N,N,N,N,N,N, N,N,N,N,N,N,N,N, N,N,K,K,K,K,N,N, N,N,N,N,N,N,N,N,
    ]
  },
];

function applyFace(pixels: RGBA[], preset: { px: FP[] }): RGBA[] {
  const np = pixels.map(p => [...p] as RGBA);
  const skinColor = pixels[8 * W + 7];
  preset.px.forEach((px, i) => {
    const x = 8 + (i % 8), y = 8 + Math.floor(i / 8);
    np[y * W + x] = px ? hexToRgba(px) : ([...skinColor] as RGBA);
  });
  return np;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  skinOverlay: string | null;
  isEquipped: boolean;
}

interface Props {
  initialSkinData: string | null;
  inventoryItems: InventoryItem[];
}

export function SkinEditor({ initialSkinData, inventoryItems }: Props) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPixel = useRef<{ x: number; y: number } | null>(null);

  const [pixels, setPixels] = useState<RGBA[]>(() => initPixels());
  const [history, setHistory] = useState<RGBA[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState("#f5c918");
  const [activeTab, setActiveTab] = useState<Category>("Faces");
  const [equippedItems, setEquippedItems] = useState<Record<string, string>>(
    () => {
      const equipped: Record<string, string> = {};
      inventoryItems.filter(i => i.isEquipped).forEach(i => {
        equipped[i.category] = i.id;
      });
      return equipped;
    }
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Decode existing skin on mount
  useEffect(() => {
    if (!initialSkinData) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, 64, 64).data;
      const newPixels: RGBA[] = [];
      for (let i = 0; i < 64 * 64; i++)
        newPixels.push([d[i*4], d[i*4+1], d[i*4+2], d[i*4+3]]);
      setPixels(newPixels);
    };
    img.src = initialSkinData;
  }, [initialSkinData]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, W * ZOOM, H * ZOOM);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const [r, g, b, a] = pixels[y * W + x];
        const locked = isLocked(x, y);
        if (a > 0) {
          if (locked) {
            ctx.fillStyle = `rgba(${Math.round(r*0.25)},${Math.round(g*0.25)},${Math.round(b*0.25)},0.6)`;
          } else {
            ctx.fillStyle = `rgba(${r},${g},${b},${a/255})`;
          }
        } else {
          ctx.fillStyle = locked
            ? "rgba(20,18,30,0.5)"
            : (x + y) % 2 === 0 ? "#2d2b3e" : "#1e1c2a";
        }
        ctx.fillRect(x * ZOOM, y * ZOOM, ZOOM, ZOOM);
      }
    }

    // Grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= W; x++) {
      ctx.beginPath(); ctx.moveTo(x*ZOOM, 0); ctx.lineTo(x*ZOOM, H*ZOOM); ctx.stroke();
    }
    for (let y = 0; y <= H; y++) {
      ctx.beginPath(); ctx.moveTo(0, y*ZOOM); ctx.lineTo(W*ZOOM, y*ZOOM); ctx.stroke();
    }

    // Face region indicator
    ctx.strokeStyle = "rgba(249,115,22,0.6)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(8 * ZOOM + 0.5, 8 * ZOOM + 0.5, 8 * ZOOM - 1, 8 * ZOOM - 1);
    ctx.setLineDash([]);

    // Locked region label
    ctx.fillStyle = "rgba(249,115,22,0.7)";
    ctx.font = `${ZOOM - 1}px monospace`;
    ctx.fillText("face", 8 * ZOOM + 2, 8 * ZOOM + ZOOM - 1);
  }, [pixels]);

  const pushHistory = useCallback((prev: RGBA[], next: RGBA[]) => {
    setHistory(h => [...h.slice(0, historyIndex + 1), prev]);
    setHistoryIndex(i => i + 1);
    setPixels(next);
  }, [historyIndex]);

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = (W * ZOOM) / rect.width;
    const scaleY = (H * ZOOM) / rect.height;
    return {
      x: Math.max(0, Math.min(W - 1, Math.floor((e.clientX - rect.left) * scaleX / ZOOM))),
      y: Math.max(0, Math.min(H - 1, Math.floor((e.clientY - rect.top) * scaleY / ZOOM))),
    };
  };

  const applyTool = useCallback((x: number, y: number, currentPixels: RGBA[]): RGBA[] | null => {
    if (isLocked(x, y)) return null;
    if (tool === "pencil") {
      const np = currentPixels.map(p => [...p] as RGBA);
      np[y * W + x] = hexToRgba(color);
      return np;
    }
    if (tool === "eraser") {
      const np = currentPixels.map(p => [...p] as RGBA);
      np[y * W + x] = [0, 0, 0, 0];
      return np;
    }
    if (tool === "fill") {
      return floodFill(currentPixels, x, y, hexToRgba(color));
    }
    if (tool === "eyedropper") {
      const rgba = currentPixels[y * W + x];
      if (rgba[3] > 0) setColor(rgbaToHex(rgba));
      return null;
    }
    return null;
  }, [tool, color]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    const { x, y } = getCoords(e);
    lastPixel.current = { x, y };
    const result = applyTool(x, y, pixels);
    if (result) {
      if (tool === "fill") {
        pushHistory(pixels, result);
      } else {
        setPixels(result);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    if (tool === "fill" || tool === "eyedropper") return;
    const { x, y } = getCoords(e);
    if (lastPixel.current?.x === x && lastPixel.current?.y === y) return;
    lastPixel.current = { x, y };
    const result = applyTool(x, y, pixels);
    if (result) setPixels(result);
  };

  const handleMouseUp = () => {
    if (isDrawing.current && tool !== "fill" && tool !== "eyedropper") {
      setHistory(h => [...h.slice(0, historyIndex + 1), pixels]);
      setHistoryIndex(i => i + 1);
    }
    isDrawing.current = false;
  };

  const undo = () => {
    if (historyIndex < 0) return;
    setPixels(history[historyIndex]);
    setHistoryIndex(i => i - 1);
  };

  const redo = () => {
    if (historyIndex >= history.length - 1) return;
    setPixels(history[historyIndex + 1]);
    setHistoryIndex(i => i + 1);
  };

  const handleSave = async () => {
    setSaving(true);
    const c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    const ctx = c.getContext("2d")!;
    const imageData = ctx.createImageData(64, 64);
    pixels.forEach(([r, g, b, a], i) => {
      imageData.data[i*4] = r; imageData.data[i*4+1] = g;
      imageData.data[i*4+2] = b; imageData.data[i*4+3] = a;
    });
    ctx.putImageData(imageData, 0, 0);
    const dataUrl = c.toDataURL("image/png");
    await fetch("/api/profile/avatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skinData: dataUrl }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  };

  const handleEquipItem = async (item: InventoryItem) => {
    const isSameEquipped = equippedItems[item.category] === item.id;
    const newEquipped = { ...equippedItems };
    if (isSameEquipped) {
      delete newEquipped[item.category];
    } else {
      newEquipped[item.category] = item.id;
    }
    setEquippedItems(newEquipped);
    await fetch("/api/inventory/equip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId: item.id, category: item.category, equip: !isSameEquipped }),
    });
  };

  const handleEquipFace = (preset: { name: string; px: FP[] }) => {
    const result = applyFace(pixels, preset);
    pushHistory(pixels, result);
  };

  const tabItems = inventoryItems.filter(i => i.category === activeTab.toUpperCase());

  const toolBtn = (t: Tool, icon: string, label: string) => (
    <button
      key={t}
      onClick={() => setTool(t)}
      title={label}
      className={`w-9 h-9 rounded-lg flex items-center justify-center text-[16px] border transition-colors ${
        tool === t
          ? "bg-[#f97316] border-[#f97316] text-white"
          : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0] hover:border-[#f97316] hover:text-[#f97316]"
      }`}
    >
      {icon}
    </button>
  );

  return (
    <div className="flex gap-4">
      {/* Canvas panel */}
      <div className="flex-shrink-0">
        <div className="flex gap-2 mb-3">
          {toolBtn("pencil", "✏️", "Pencil")}
          {toolBtn("eraser", "🧹", "Eraser")}
          {toolBtn("fill", "🪣", "Fill")}
          {toolBtn("eyedropper", "💉", "Eyedropper")}
          <div className="w-px bg-[#2d2b3e] mx-1" />
          <button
            onClick={undo}
            disabled={historyIndex < 0}
            title="Undo"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[16px] bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] disabled:opacity-30 hover:border-[#4a4860] transition-colors"
          >↩</button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            title="Redo"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[16px] bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] disabled:opacity-30 hover:border-[#4a4860] transition-colors"
          >↪</button>
        </div>

        <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-xl overflow-hidden cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={W * ZOOM}
            height={H * ZOOM}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ display: "block" }}
          />
        </div>

        <div className="text-[10px] text-[#6a6780] mt-2">
          Editing skin template · Locked regions are greyed out
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">

        {/* Color picker */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-3">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Color</div>
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-lg border border-[#2d2b3e] flex-shrink-0"
              style={{ background: color }}
            />
            <input
              type="color"
              value={color}
              onChange={e => setColor(e.target.value)}
              className="w-10 h-10 rounded-lg border-0 bg-transparent cursor-pointer p-0"
            />
            <input
              type="text"
              value={color}
              onChange={e => {
                const v = e.target.value;
                if (/^#[0-9a-f]{6}$/i.test(v)) setColor(v);
              }}
              className="flex-1 bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-2 py-1.5 text-[12px] text-[#e8e6f0] outline-none font-mono focus:border-[#f9731688]"
              maxLength={7}
            />
          </div>
          {/* Skin tone presets */}
          <div className="text-[10px] text-[#6a6780] mb-2">Skin tones</div>
          <div className="flex gap-1.5 flex-wrap">
            {["#f5c918","#e8b887","#c68642","#a0522d","#7b3f00","#4a2c0a","#ffe4c4","#ffcd94"].map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded border-2 transition-colors ${color === c ? "border-[#f97316]" : "border-transparent hover:border-[#4a4860]"}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Cosmetics panel */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-3 flex-1">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Cosmetics</div>

          {/* Category tabs */}
          <div className="flex flex-wrap gap-1 mb-3">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                  activeTab === cat
                    ? "bg-[#f97316] border-[#f97316] text-white"
                    : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0] hover:border-[#4a4860]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Faces tab */}
          {activeTab === "Faces" && (
            <div className="flex flex-col gap-2">
              <div className="text-[10px] text-[#6a6780] mb-1">Default faces</div>
              <div className="grid grid-cols-3 gap-2">
                {FACES.map(face => (
                  <button
                    key={face.name}
                    onClick={() => handleEquipFace(face)}
                    className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg p-2 text-center hover:border-[#f97316] transition-colors"
                  >
                    <div className="text-[11px] text-[#9490b0]">{face.name}</div>
                  </button>
                ))}
              </div>
              {tabItems.length > 0 && (
                <>
                  <div className="text-[10px] text-[#6a6780] mt-2 mb-1">Owned faces</div>
                  <div className="grid grid-cols-3 gap-2">
                    {tabItems.map(item => (
                      <button
                        key={item.id}
                        onClick={() => handleEquipItem(item)}
                        className={`bg-[#0d0d12] border rounded-lg p-2 text-center transition-colors ${
                          equippedItems[item.category] === item.id
                            ? "border-[#f97316] bg-[#2d1a0a]"
                            : "border-[#2d2b3e] hover:border-[#f97316]"
                        }`}
                      >
                        <div className="text-[11px] text-[#9490b0]">{item.name}</div>
                        {equippedItems[item.category] === item.id && (
                          <div className="text-[9px] text-[#f97316]">Equipped</div>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Other tabs */}
          {activeTab !== "Faces" && (
            <div className="flex flex-col gap-2">
              {tabItems.length === 0 ? (
                <div className="text-center py-6">
                  <div className="text-[12px] text-[#6a6780] mb-2">No {activeTab.toLowerCase()} owned yet.</div>
                  <a href="/shop" className="text-[11px] text-[#f97316] hover:underline">Visit the shop</a>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {tabItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleEquipItem(item)}
                      className={`bg-[#0d0d12] border rounded-lg p-2 text-center transition-colors ${
                        equippedItems[item.category] === item.id
                          ? "border-[#f97316] bg-[#2d1a0a]"
                          : "border-[#2d2b3e] hover:border-[#f97316]"
                      }`}
                    >
                      <div className="text-[11px] text-[#9490b0]">{item.name}</div>
                      {equippedItems[item.category] === item.id && (
                        <div className="text-[9px] text-[#f97316]">Equipped</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#f97316] text-white text-[13px] font-medium py-2.5 rounded-xl disabled:opacity-50 transition-colors hover:bg-[#ea6c0e]"
        >
          {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Avatar"}
        </button>
      </div>
    </div>
  );
}
