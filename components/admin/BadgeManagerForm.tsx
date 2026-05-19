"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

type BadgeIconType = "EMOJI" | "IMAGE";

type Badge = {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  sortOrder: number;
  iconType: BadgeIconType;
  iconImage: string | null;
};

type EditState = {
  name: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  iconType: BadgeIconType;
  iconImage: string | null;
};

type CropContext = { context: "create" } | { context: "edit"; badgeId: string };

function getCroppedImg(image: HTMLImageElement, crop: PixelCrop): string {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    128,
    128
  );
  return canvas.toDataURL("image/png");
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number): Crop {
  return centerCrop(
    makeAspectCrop({ unit: "%", width: 90 }, 1, mediaWidth, mediaHeight),
    mediaWidth,
    mediaHeight
  );
}

export function BadgeManagerForm({ badges }: { badges: Badge[] }) {
  const router = useRouter();

  // Create form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#f97316");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState(999);
  const [createIconType, setCreateIconType] = useState<BadgeIconType>("EMOJI");
  const [createIconImage, setCreateIconImage] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Edit state per badge
  const [editState, setEditState] = useState<Record<string, EditState>>(
    Object.fromEntries(
      badges.map(b => [
        b.id,
        {
          name: b.name,
          description: b.description,
          icon: b.icon,
          color: b.color,
          sortOrder: b.sortOrder,
          iconType: b.iconType ?? "EMOJI",
          iconImage: b.iconImage ?? null,
        },
      ])
    )
  );

  // Shared crop state
  const [cropContext, setCropContext] = useState<CropContext | null>(null);
  const [cropSrc, setCropSrc] = useState<string>("");
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const createFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height));
  }, []);

  const handleFileSelect = (file: File, context: CropContext) => {
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(reader.result as string);
      setCropContext(context);
      setCrop(undefined);
      setCompletedCrop(null);
    };
    reader.readAsDataURL(file);
  };

  const handleCropConfirm = () => {
    if (!imgRef.current || !completedCrop || !cropContext) return;
    const base64 = getCroppedImg(imgRef.current, completedCrop);
    if (cropContext.context === "create") {
      setCreateIconImage(base64);
    } else {
      setEditState(prev => ({
        ...prev,
        [cropContext.badgeId]: { ...prev[cropContext.badgeId], iconImage: base64 },
      }));
    }
    setCropContext(null);
    setCropSrc("");
  };

  const handleCropCancel = () => {
    setCropContext(null);
    setCropSrc("");
    setCrop(undefined);
    setCompletedCrop(null);
  };

  const handleCreate = async () => {
    setStatus("loading");
    setError("");
    const res = await fetch("/api/admin/badges/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug,
        description,
        color,
        icon,
        sortOrder,
        iconType: createIconType,
        iconImage: createIconType === "IMAGE" ? createIconImage : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      setStatus("error");
      return;
    }
    setStatus("success");
    setName("");
    setSlug("");
    setDescription("");
    setColor("#f97316");
    setIcon("");
    setSortOrder(999);
    setCreateIconType("EMOJI");
    setCreateIconImage(null);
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
    const edit = editState[badgeId];
    await fetch("/api/admin/badges/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        badgeId,
        name: edit.name,
        description: edit.description,
        icon: edit.icon,
        color: edit.color,
        sortOrder: edit.sortOrder,
        iconType: edit.iconType,
        iconImage: edit.iconType === "IMAGE" ? edit.iconImage : null,
      }),
    });
    setSaving(null);
    setExpandedId(null);
    router.refresh();
  };

  const isCreateDisabled =
    !name ||
    !slug ||
    status === "loading" ||
    (createIconType === "EMOJI" && !icon) ||
    (createIconType === "IMAGE" && !createIconImage);

  return (
    <>
      {/* Crop modal */}
      {cropContext && cropSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-5 flex flex-col gap-4 max-w-sm w-full mx-4">
            <div className="text-[13px] font-medium text-[#e8e6f0]">Crop image</div>
            <div className="flex justify-center">
              <ReactCrop
                crop={crop}
                onChange={c => setCrop(c)}
                onComplete={c => setCompletedCrop(c)}
                aspect={1}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={cropSrc}
                  alt="Crop preview"
                  onLoad={onImageLoad}
                  style={{ maxHeight: "300px", maxWidth: "100%" }}
                />
              </ReactCrop>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCropConfirm}
                disabled={!completedCrop}
                className="flex-1 bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40"
              >
                Confirm crop
              </button>
              <button
                onClick={handleCropCancel}
                className="flex-1 bg-[#2d2b3e] text-[#e8e6f0] text-[12px] font-medium px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {/* Existing badges */}
        <div className="flex flex-col gap-2">
          {badges.map((badge) => {
            const edit = editState[badge.id];
            const isExpanded = expandedId === badge.id;
            return (
              <div key={badge.id} className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg overflow-hidden">
                <div className="flex items-center gap-3 px-3 py-2">
                  {edit.iconType === "IMAGE" && edit.iconImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={edit.iconImage} alt={edit.name} className="w-[18px] h-[18px] rounded-sm object-cover" />
                  ) : (
                    <span className="text-[18px]">{edit.icon}</span>
                  )}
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
                        <label className="text-[10px] text-[#9490b0] block mb-1">Sort order</label>
                        <input
                          type="number"
                          value={edit.sortOrder}
                          onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], sortOrder: parseInt(e.target.value) } }))}
                          className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Description</label>
                      <input
                        value={edit.description}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], description: e.target.value } }))}
                        placeholder="Awarded to..."
                        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                      />
                    </div>

                    {/* Icon type toggle */}
                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Icon type</label>
                      <div className="flex gap-1">
                        {(["EMOJI", "IMAGE"] as BadgeIconType[]).map(type => (
                          <button
                            key={type}
                            onClick={() => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], iconType: type } }))}
                            className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                              edit.iconType === type
                                ? "bg-[#f97316] text-white"
                                : "bg-[#16151f] border border-[#2d2b3e] text-[#9490b0]"
                            }`}
                          >
                            {type === "EMOJI" ? "Emoji" : "Image"}
                          </button>
                        ))}
                      </div>
                    </div>

                    {edit.iconType === "EMOJI" ? (
                      <div>
                        <label className="text-[10px] text-[#9490b0] block mb-1">Icon (emoji)</label>
                        <input
                          value={edit.icon}
                          onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], icon: e.target.value } }))}
                          className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="text-[10px] text-[#9490b0] block mb-1">Image</label>
                        <div className="flex items-center gap-2">
                          {edit.iconImage && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={edit.iconImage} alt="Badge icon" className="w-8 h-8 rounded object-cover border border-[#2d2b3e]" />
                          )}
                          <button
                            onClick={() => editFileInputRefs.current[badge.id]?.click()}
                            className="bg-[#16151f] border border-[#2d2b3e] text-[#9490b0] text-[10px] px-3 py-1.5 rounded-lg hover:text-[#e8e6f0] transition-colors"
                          >
                            {edit.iconImage ? "Change image" : "Upload image"}
                          </button>
                          <input
                            ref={el => { editFileInputRefs.current[badge.id] = el; }}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) handleFileSelect(file, { context: "edit", badgeId: badge.id });
                              e.target.value = "";
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="text-[10px] text-[#9490b0] block mb-1">Color</label>
                      <input
                        type="color"
                        value={edit.color}
                        onChange={e => setEditState(prev => ({ ...prev, [badge.id]: { ...prev[badge.id], color: e.target.value } }))}
                        className="w-full h-[30px] bg-[#16151f] border border-[#2d2b3e] rounded-lg px-1 py-0.5 outline-none cursor-pointer"
                      />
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
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Badge name"
                  className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#9490b0] block mb-1">Slug</label>
                <input
                  value={slug}
                  onChange={e => setSlug(e.target.value.toLowerCase().replace(/\s/g, "-"))}
                  placeholder="badge-slug"
                  className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Description</label>
              <input
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Awarded to..."
                className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
              />
            </div>

            {/* Icon type toggle */}
            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Icon type</label>
              <div className="flex gap-1">
                {(["EMOJI", "IMAGE"] as BadgeIconType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setCreateIconType(type)}
                    className={`px-3 py-1 rounded text-[10px] font-medium transition-colors ${
                      createIconType === type
                        ? "bg-[#f97316] text-white"
                        : "bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0]"
                    }`}
                  >
                    {type === "EMOJI" ? "Emoji" : "Image"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {createIconType === "EMOJI" ? (
                <div>
                  <label className="text-[10px] text-[#9490b0] block mb-1">Icon (emoji)</label>
                  <input
                    value={icon}
                    onChange={e => setIcon(e.target.value)}
                    placeholder="🏆"
                    className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-[10px] text-[#9490b0] block mb-1">Image</label>
                  <div className="flex items-center gap-2">
                    {createIconImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={createIconImage} alt="Badge icon preview" className="w-8 h-8 rounded object-cover border border-[#2d2b3e]" />
                    )}
                    <button
                      onClick={() => createFileInputRef.current?.click()}
                      className="bg-[#0d0d12] border border-[#2d2b3e] text-[#9490b0] text-[10px] px-3 py-1.5 rounded-lg hover:text-[#e8e6f0] transition-colors"
                    >
                      {createIconImage ? "Change image" : "Upload image"}
                    </button>
                    <input
                      ref={createFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) handleFileSelect(file, { context: "create" });
                        e.target.value = "";
                      }}
                    />
                  </div>
                </div>
              )}
              <div>
                <label className="text-[10px] text-[#9490b0] block mb-1">Color</label>
                <input
                  type="color"
                  value={color}
                  onChange={e => setColor(e.target.value)}
                  className="w-full h-[30px] bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-1 py-0.5 outline-none cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-[#9490b0] block mb-1">Sort order</label>
              <input
                type="number"
                value={sortOrder}
                onChange={e => setSortOrder(parseInt(e.target.value))}
                className="w-full bg-[#0d0d12] border border-[#2d2b3e] rounded-lg px-3 py-1.5 text-[12px] text-[#e8e6f0] outline-none"
              />
            </div>

            {error && <div className="text-[11px] text-[#e24b4a]">{error}</div>}

            <button
              onClick={handleCreate}
              disabled={isCreateDisabled}
              className="bg-[#f97316] text-white text-[12px] font-medium px-4 py-2 rounded-lg disabled:opacity-40"
            >
              {status === "loading" ? "Creating..." : status === "success" ? "✓ Badge created" : "Create badge"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}