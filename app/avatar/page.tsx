import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { SkinEditor } from "@/components/SkinEditor";

const N = null, K = "#1a1a1a", W = "#ffffff";
type FP = string | null;
const FACES: { name: string; px: FP[] }[] = [
  { name: "Noob", px: [N,N,N,N,N,N,N,N,N,N,K,K,N,K,K,N,N,N,K,W,N,K,W,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
  { name: "Grin", px: [N,N,N,N,N,N,N,N,N,K,K,N,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,K,K,K,K,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N] },
  { name: "Stern", px: [N,N,N,N,N,N,N,N,N,K,K,K,N,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N] },
  { name: "Wink", px: [N,N,N,N,N,N,N,N,N,N,K,N,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,N,N,N,N,N,K,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
  { name: "Sad", px: [N,N,N,N,N,N,N,N,N,N,K,K,N,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,K,N,N,N,N,N,K,N,N,N,N,N,N,N,N] },
  { name: "Cool", px: [N,N,N,N,N,N,N,N,N,K,K,K,N,K,K,K,N,K,N,K,N,K,N,K,N,K,K,K,N,K,K,K,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,N,K,K,K,K,N,N,N,N,N,N,N,N,N,N] },
];

function detectFaceIndex(data: Buffer): number {
  const W64 = 64;
  for (let fi = 0; fi < FACES.length; fi++) {
    const face = FACES[fi];
    let matches = true;
    for (let i = 0; i < 64; i++) {
      const expected = face.px[i];
      if (expected === null) continue;
      const fx = 8 + (i % 8);
      const fy = 8 + Math.floor(i / 8);
      const idx = (fy * W64 + fx) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      if (expected === "#1a1a1a" && (r > 40 || g > 40 || b > 40)) { matches = false; break; }
      if (expected === "#ffffff" && (r < 220 || g < 220 || b < 220)) { matches = false; break; }
    }
    if (matches) return fi;
  }
  return 0;
}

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

  let initialSkinColor = "#f5c918";
  let initialFaceIndex = 0;

  if (user?.skinData) {
    try {
      const base64 = user.skinData.replace(/^data:image\/png;base64,/, "");
      const buf = Buffer.from(base64, "base64");
      const { data } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });

      // Detect skin color from left side of head (x=0, y=8)
      const idx = (8 * 64 + 0) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      initialSkinColor = "#" + [r, g, b].map(c => c.toString(16).padStart(2, "0")).join("");

      // Detect face preset from face region (x=8-15, y=8-15)
      initialFaceIndex = detectFaceIndex(data);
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
        initialFaceIndex={initialFaceIndex}
        inventoryItems={inventoryItems}
      />
    </div>
  );
}
