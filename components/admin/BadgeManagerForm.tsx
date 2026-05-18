"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Badge = { id: string; name: string; slug: string; color: string; icon: string; sortOrder: number };

export function BadgeManagerForm({ badges }: { badges: Badge[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [color, setColor] = useState("#f97316");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState(999);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [editState, setEditState] = useState<Record<string, { name: string; icon: string; color: string; sortOrder: number }>>(
    Object.fromEntries(badges.map(b => [b.id, { name: b.name, icon: b.icon, color: b.color, sortOrder: b.sortOrder }]))
  );

  const handleCreate = async () => {
    setStatus("loading");
    setError("");
    const res = await fetch("/api/admin/badges/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, color, icon, sortOrder }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }
    setStatus("success");
    setName(""); setSlug(""); setColor("#f97316"); setIcon(""); setSortOrder(999);
    setTimeout(() => setStatus("idle"), 3000);
    router.refresh();
  };

  const handleDelete = async (badgeId: string) => {
    setDeleting(badgeId);
    await fetch("/api/admin/badges/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ badgeId }),
    });
    setDeleting(null);
    router.refresh();
  };

  const handleSave = async (badgeId: string) => {
    setSaving(badgeId);
    await fetch("/api/admin/badges/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ badgeId, ...editState[badgeId] }),
    });
    setSaving(null);
    setExpandedId(null);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Existing badges */}
      <div className="flex flex-col gap-2">
        {badges.map((badge) => {
          const edit = editState[badge.id] ?? { name: badge.name, icon: badge.icon, color: badge.color, sortOrder: badge.sortOrder };
          const isExpanded = expandedId === badge.id;
          return (
            <div key={badge.id} className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg overflow-hidden">
              <div className="flex items-center gap-3 px-3 py-2">
                <span className="text-[18px]">{edit.icon}</span>
                <span className="text-[12px] font-medium flex-1" style={{ color: edit.color }}>{edit.name}</span>
                <span className="text-[10px] text-[#6a6780]">#{edit.sortOrder}</span>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : badge.id)}
                  className="text-[#9490b0] text-[10px] hover:text-[#e8e6f0] transition-colors"
                >
                  {isExpanded ? "Cancel" : "Edit"}
                </button>
                <button
                  onClick={() => handleDelete(badge.id)}
                  disabled={deleting === badge.id}
                  className="text-[#e24b4a] text-[10px] hover:opacity-70 disabled:opacity-40"
                >
                  Remove
                </button>
              </div>

              {isExpanded && (
                <div className="px-3 pb-3 border-t border-[#2d2b3e] pt-3 flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Name</label>
                      <input
                        value={edit.name}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], name: e.target.value } }))}
                        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Icon (emoji)</label>
                      <input
                        value={edit.icon}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], icon: e.target.value } }))}
                        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Color</label>
                      <input
                        type="color"
                        value={edit.color}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], color: e.target.value } }))}
                        className="w-full h-[30px] bg-[#16151f] border border-[#2d2b3e] rounded-lg px-1 py-0.5 outline-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Sort order</label>
                      <input
                        type="number"
                        value={edit.sortOrder}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], sortOrder: parseInt(e.target.value) } }))}
                        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                      />
                    </div>
                  </div>
                  <button
                    onClick={() => handleSave(badge.id)}
                    disabled={saving === badge.id}
                    className="bg-[#f97316] text-white text-[11px] font-medium px-4 py-1.5 rounded-lg disabled:opacity-40 self-start"
                  >
                    {saving === badge.id ? "Saving..." : "Save changes"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Create new badge */}
      <div className="border-t border-[#2d2b3e] pt-4">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">Add badge</div>
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Badge name" className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none" />
            </div>
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Slug</label>
              <input value={slug} onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s/g, "-"))} placeholder="badge-slug" className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Icon (emoji)</label>
              <input value={icon} onChange={e => setIcon(e.target.value)} placeholder="🏆" className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none" />
            </div>
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Color</label>
              <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-full h-[30px] bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-1 py-0.5 outline-none cursor-pointer" />
            </div>
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Sort order</label>
              <input type="number" value={sortOrder} onChange={e => setSortOrder(parseInt(e.target.value))} className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none" />
            </div>
          </div>

          {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}

          <button
            onClick={handleCreate}
            disabled={!name || !slug || !icon || status === "loading"}
            className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40"
          >
            {status === "loading" ? "Creating..." : status === "success" ? "✓ Badge created" : "Create badge"}
          </button>
        </div>
      </div>
    </div>
  );
}