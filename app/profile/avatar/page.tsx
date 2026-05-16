"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AvatarSvg, defaultAvatar } from "@/components/Avatar";

const skinTones = ["#f5c07a", "#f8d5b0", "#d4956a", "#a0522d", "#6b3318", "#3d1a0a"];
const hairColors = ["#5c3d11", "#1a1a1a", "#d4a017", "#c0392b", "#e8e6f0", "#378add", "#1d9e75", "#f97316"];
const shirtColors = ["#4a90d9", "#e24b4a", "#1d9e75", "#f97316", "#7f77dd", "#e8e6f0", "#2a2a2a", "#ba7517"];
const pantsColors = ["#2c5282", "#1a1a1a", "#5f5e5a", "#3b6d11", "#993556", "#534ab7"];
const shoeColors = ["#1a1a1a", "#e8e6f0", "#e24b4a", "#4a90d9", "#f97316"];
const hatColors = ["#333333", "#e24b4a", "#4a90d9", "#1d9e75", "#f97316"];

type AvatarData = {
  skin: string;
  hair: string;
  hairStyle: string;
  shirt: string;
  pants: string;
  shoes: string;
  hatStyle: string;
  hatColor: string;
  glasses: boolean;
};

export default function AvatarEditorPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"body" | "clothes" | "accessories">("body");
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState<AvatarData>(defaultAvatar);

  useEffect(() => {
    fetch("/api/profile/avatar")
      .then((r) => r.json())
      .then((data) => {
        if (data.avatarData) setAvatar({ ...defaultAvatar, ...data.avatarData });
      })
      .catch(() => {});
  }, []);

  const set = (key: keyof AvatarData, value: string | boolean) =>
    setAvatar((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/profile/avatar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatarData: avatar }),
    });
    setSaving(false);
    router.push("/profile");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.push("/profile")}
          className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg"
        >
          ← Back
        </button>
        <h1 className="text-[15px] font-medium text-[#e8e6f0]">Avatar Editor</h1>
      </div>

      <div className="flex gap-4 items-start">
        {/* Preview */}
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 flex flex-col items-center flex-shrink-0 w-36">
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Preview</div>
          <AvatarSvg data={avatar} width={90} height={118} />
          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-4 w-full bg-[#f97316] text-white text-[11px] font-medium py-2 rounded-lg disabled:opacity-40"
          >
            {saving ? "Saving..." : "Save avatar"}
          </button>
        </div>

        {/* Controls */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="flex gap-1 mb-4">
            {(["body", "clothes", "accessories"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`text-[11px] px-3 py-1.5 rounded-md capitalize ${
                  tab === t
                    ? "bg-[#2d2b3e] text-[#f97316]"
                    : "text-[#9490b0] hover:text-[#e8e6f0]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Body tab */}
          {tab === "body" && (
            <div className="flex flex-col gap-4">
              <Section label="Skin tone">
                <SwatchRow colors={skinTones} value={avatar.skin} onChange={(c) => set("skin", c)} />
              </Section>
              <Section label="Hair style">
                <div className="flex gap-2 flex-wrap">
                  {["none", "short", "long", "mohawk"].map((s) => (
                    <button
                      key={s}
                      onClick={() => set("hairStyle", s)}
                      className={`text-[11px] px-3 py-1 rounded-md border capitalize ${
                        avatar.hairStyle === s
                          ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                          : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </Section>
              <Section label="Hair color">
                <SwatchRow colors={hairColors} value={avatar.hair} onChange={(c) => set("hair", c)} />
              </Section>
            </div>
          )}

          {/* Clothes tab */}
          {tab === "clothes" && (
            <div className="flex flex-col gap-4">
              <Section label="Shirt color">
                <SwatchRow colors={shirtColors} value={avatar.shirt} onChange={(c) => set("shirt", c)} />
              </Section>
              <Section label="Pants color">
                <SwatchRow colors={pantsColors} value={avatar.pants} onChange={(c) => set("pants", c)} />
              </Section>
              <Section label="Shoe color">
                <SwatchRow colors={shoeColors} value={avatar.shoes} onChange={(c) => set("shoes", c)} />
              </Section>
            </div>
          )}

          {/* Accessories tab */}
          {tab === "accessories" && (
            <div className="flex flex-col gap-4">
              <Section label="Hat">
                <div className="flex gap-2 flex-wrap">
                  {["none", "cap"].map((s) => (
                    <button
                      key={s}
                      onClick={() => set("hatStyle", s)}
                      className={`text-[11px] px-3 py-1 rounded-md border capitalize ${
                        avatar.hatStyle === s
                          ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                          : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </Section>
              {avatar.hatStyle !== "none" && (
                <Section label="Hat color">
                  <SwatchRow colors={hatColors} value={avatar.hatColor} onChange={(c) => set("hatColor", c)} />
                </Section>
              )}
              <Section label="Glasses">
                <div className="flex gap-2">
                  {[{ label: "None", value: false }, { label: "Square frames", value: true }].map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => set("glasses", opt.value)}
                      className={`text-[11px] px-3 py-1 rounded-md border ${
                        avatar.glasses === opt.value
                          ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                          : "bg-[#1e1c2a] border-[#2d2b3e] text-[#9490b0]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </Section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">{label}</div>
      {children}
    </div>
  );
}

function SwatchRow({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`w-6 h-6 rounded-full border-2 transition-all ${
            value === c ? "border-white scale-110" : "border-transparent"
          }`}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}
