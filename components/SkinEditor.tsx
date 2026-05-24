"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const SKIN_TONES = [
  { name: "Noob Yellow",   hex: "#f5c918" },
  { name: "Fair",          hex: "#ffe4c4" },
  { name: "Light",         hex: "#e8b887" },
  { name: "Medium Light",  hex: "#c68642" },
  { name: "Medium",        hex: "#a0522d" },
  { name: "Medium Dark",   hex: "#7b3f00" },
  { name: "Dark",          hex: "#4a2c0a" },
  { name: "Pale",          hex: "#f0d0b0" },
  { name: "Pink",          hex: "#f4b8a0" },
  { name: "Tan",           hex: "#d2966e" },
  { name: "Brown",         hex: "#8b5e3c" },
  { name: "Deep",          hex: "#3b1f0e" },
];

const N = null, K = "#1a1a1a", W = "#ffffff";
type FP = string | null;

const FACES: { name: string; px: FP[] }[] = [
  { name: "Noob",  px: [N,N,N,N,N,N,N,N,N,N,K,K,N,K,K,N,N,N,K,W,N,K,W,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
  { name: "Grin",  px: [N,N,N,N,N,N,N,N,N,K,K,N,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,K,K,K,K,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N] },
  { name: "Stern", px: [N,N,N,N,N,N,N,N,N,K,K,K,N,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N] },
  { name: "Wink",  px: [N,N,N,N,N,N,N,N,N,N,K,N,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
  { name: "Sad",   px: [N,N,N,N,N,N,N,N,N,N,K,K,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,K,N,N,N,N,N,K,N,N,N,N,N,N,N,N] },
  { name: "Cool",  px: [N,N,N,N,N,N,N,N,N,K,K,K,N,K,K,K,N,K,N,K,N,K,N,K,N,K,K,K,N,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
];

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  skinOverlay: string | null;
  isEquipped: boolean;
}

interface Props {
  userId: string;
  initialSkinColor: string;
  initialFaceIndex: number;
  inventoryItems: InventoryItem[];
  canUseCustomColor: boolean;
  initialEquippedSkinId: string | null;
}

export function SkinEditor({
  userId,
  initialSkinColor,
  initialFaceIndex,
  inventoryItems,
  canUseCustomColor,
  initialEquippedSkinId,
}: Props) {
  const router = useRouter();
  const [skinColor, setSkinColor]       = useState(initialSkinColor);
  const [hexDraft, setHexDraft]         = useState(initialSkinColor);
  const [activeTab, setActiveTab]       = useState<"Faces" | "Skins">("Faces");
  const [equippedFace, setEquippedFace] = useState<number>(initialFaceIndex);
  const [equippedSkinId, setEquippedSkinId] = useState<string | null>(initialEquippedSkinId);
  const [saving, setSaving]             = useState(false);
  const [saved, setSaved]               = useState(false);
  const [previewKey, setPreviewKey]     = useState(() => Date.now());

  const faceItems = inventoryItems.filter(i => i.category === "FACE");
  const skinItems = inventoryItems.filter(i => i.category === "SKIN");

  const applyHexDraft = () => {
    if (/^#[0-9a-f]{6}$/i.test(hexDraft)) setSkinColor(hexDraft);
    else setHexDraft(skinColor);
  };

  const handleColorChange = (hex: string) => {
    setSkinColor(hex);
    setHexDraft(hex);
  };

  const handleSave = async () => {
    setSaving(true);

    // Equip the selected skin in inventory if changed
    if (equippedSkinId !== initialEquippedSkinId) {
      if (equippedSkinId) {
        await fetch("/api/inventory/equip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: equippedSkinId, category: "SKIN", equip: true }),
        });
      } else if (initialEquippedSkinId) {
        await fetch("/api/inventory/equip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: initialEquippedSkinId, category: "SKIN", equip: false }),
        });
      }
    }

    await fetch("/api/avatar/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skinColor,
        faceIndex: equippedFace,
        equippedSkinId,
      }),
    });

    setSaving(false);
    setSaved(true);
    setPreviewKey(Date.now());
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  };

  return (
    <div className="flex gap-4 items-start">

      {/* Left panel -- full body render */}
      <div className="flex-shrink-0 bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 flex flex-col items-center gap-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest">Character</div>
        <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-xl overflow-hidden" style={{ width: 128, height: 256 }}>
          <img
            key={previewKey}
            src={`/api/skins/${userId}?view=body&t=${previewKey}`}
            alt="Character preview"
            className="w-full h-full"
            style={{ imageRendering: "pixelated" }}
          />
        </div>
        <div className="text-[10px] text-[#6a6780] text-center">Updates on save</div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col gap-3 min-w-0">

        {/* Head preview */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Preview</div>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#0d0d12] border border-[#2d2b3e] flex-shrink-0">
              <img
                key={previewKey}
                src={`/api/skins/${userId}?view=head&t=${previewKey}`}
                alt="Face preview"
                className="w-full h-full object-cover"
                style={{ imageRendering: "pixelated" }}
              />
            </div>
            <div className="text-[11px] text-[#9490b0] leading-relaxed">
              How your avatar appears in the navbar and user lists.
            </div>
          </div>
        </div>

        {/* Skin color */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Skin color</div>
          <div className="grid grid-cols-6 gap-2 mb-3">
            {SKIN_TONES.map(tone => (
              <button
                key={tone.hex}
                onClick={() => handleColorChange(tone.hex)}
                title={tone.name}
                className={`h-9 rounded-lg border-2 transition-all ${
                  skinColor === tone.hex
                    ? "border-[#f97316] scale-110"
                    : "border-transparent hover:border-[#4a4860]"
                }`}
                style={{ background: tone.hex }}
              />
            ))}
          </div>
          {canUseCustomColor ? (
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={skinColor}
                onChange={e => handleColorChange(e.target.value)}
                className="w-9 h-9 rounded-lg border border-[#2d2b3e] cursor-pointer bg-transparent p-0.5"
              />
              <span className="text-[11px] text-[#9490b0]">Custom color</span>
              <input
                type="text"
                value={hexDraft}
                onChange={e => setHexDraft(e.target.value)}
                onBlur={applyHexDraft}
                onKeyDown={e => { if (e.key === "Enter") applyHexDraft(); }}
                className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-2 py-1.5 text-[12px] text-[#e8e6f0] outline-none font-mono w-24 focus:border-[#f9731688]"
                maxLength={7}
              />
            </div>
          ) : (
            <div className="text-[10px] text-[#6a6780]">
              Upgrade to Builders Club or higher to unlock custom colors.
            </div>
          )}
        </div>

        {/* Wardrobe */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Wardrobe</div>

          <div className="flex gap-1.5 mb-4">
            {(["Faces", "Skins"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-[11px] px-3 py-1.5 rounded-lg border transition-colors ${
                  activeTab === tab
                    ? "bg-[#f97316] border-[#f97316] text-white"
                    : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0] hover:border-[#4a4860]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Faces" && (
            <div className="flex flex-col gap-3">
              <div className="text-[11px] text-[#9490b0]">Default faces</div>
              <div className="grid grid-cols-3 gap-2">
                {FACES.map((face, i) => (
                  <button
                    key={face.name}
                    onClick={() => setEquippedFace(i)}
                    className={`bg-[#0d0d12] border rounded-lg px-3 py-2.5 text-center transition-colors ${
                      equippedFace === i
                        ? "border-[#f97316] bg-[#2d1a0a]"
                        : "border-[#2d2b3e] hover:border-[#f97316]"
                    }`}
                  >
                    <div className="text-[12px] text-[#e8e6f0]">{face.name}</div>
                    {equippedFace === i && <div className="text-[9px] text-[#f97316] mt-0.5">Equipped</div>}
                  </button>
                ))}
              </div>

              {faceItems.length > 0 && (
                <>
                  <div className="text-[11px] text-[#9490b0] mt-1">Owned faces</div>
                  <div className="grid grid-cols-3 gap-2">
                    {faceItems.map(item => (
                      <button
                        key={item.id}
                        onClick={() => setEquippedFace(-1)}
                        className={`bg-[#0d0d12] border rounded-lg px-3 py-2.5 text-center transition-colors ${
                          item.isEquipped
                            ? "border-[#f97316] bg-[#2d1a0a]"
                            : "border-[#2d2b3e] hover:border-[#f97316]"
                        }`}
                      >
                        <div className="text-[12px] text-[#e8e6f0]">{item.name}</div>
                        {item.isEquipped && <div className="text-[9px] text-[#f97316] mt-0.5">Equipped</div>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "Skins" && (
            <div>
              {skinItems.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-[12px] text-[#6a6780] mb-2">No skins owned yet.</div>
                  <a href="/shop" className="text-[11px] text-[#f97316] hover:underline">Visit the shop</a>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setEquippedSkinId(null)}
                    className={`bg-[#0d0d12] border rounded-lg px-3 py-2.5 text-left transition-colors ${
                      equippedSkinId === null
                        ? "border-[#f97316] bg-[#2d1a0a]"
                        : "border-[#2d2b3e] hover:border-[#f97316]"
                    }`}
                  >
                    <div className="text-[12px] text-[#e8e6f0]">Default</div>
                    {equippedSkinId === null && <div className="text-[9px] text-[#f97316] mt-0.5">Equipped</div>}
                  </button>
                  {skinItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setEquippedSkinId(item.id)}
                      className={`bg-[#0d0d12] border rounded-lg px-3 py-2.5 flex items-center gap-3 transition-colors ${
                        equippedSkinId === item.id
                          ? "border-[#f97316] bg-[#2d1a0a]"
                          : "border-[#2d2b3e] hover:border-[#f97316]"
                      }`}
                    >
                      {item.skinOverlay && (
                        <img
                          src={item.skinOverlay}
                          alt={item.name}
                          className="w-10 h-5 rounded border border-[#2d2b3e] flex-shrink-0"
                          style={{ imageRendering: "pixelated" }}
                        />
                      )}
                      <div className="text-left">
                        <div className="text-[12px] text-[#e8e6f0]">{item.name}</div>
                        {equippedSkinId === item.id && <div className="text-[9px] text-[#f97316] mt-0.5">Equipped</div>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#f97316] text-white text-[13px] font-medium py-2.5 rounded-xl disabled:opacity-50 hover:bg-[#ea6c0e] transition-colors"
        >
          {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Avatar"}
        </button>
      </div>
    </div>
  );
}
