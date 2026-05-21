import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { SkinEditor } from "@/components/SkinEditor";

export default async function AvatarPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/api/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      skinData: true,
      inventory: {
        include: {
          item: {
            select: {
              id: true,
              name: true,
              category: true,
              skinOverlay: true,
            },
          },
        },
      },
    },
  });

  // Extract current skin color from saved skin by sampling pixel at (0, 8)
  // which is always the skin-colored left side of the head
  let initialSkinColor = "#f5c918";
  if (user?.skinData) {
    try {
      const base64 = user.skinData.replace(/^data:image\/png;base64,/, "");
      const buf = Buffer.from(base64, "base64");
      const { data } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
      const idx = (8 * 64 + 0) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      initialSkinColor = "#" + [r, g, b].map(c => c.toString(16).padStart(2, "0")).join("");
    } catch {}
  }

  const inventoryItems = (user?.inventory ?? []).map(inv => ({
    id: inv.item.id,
    name: inv.item.name,
    category: inv.item.category as string,
    skinOverlay: inv.item.skinOverlay,
    isEquipped: inv.isEquipped,
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0]">Avatar Editor</h1>
      </div>
      <SkinEditor
        userId={session.user.id}
        initialSkinColor={initialSkinColor}
        inventoryItems={inventoryItems}
      />
    </div>
  );
}