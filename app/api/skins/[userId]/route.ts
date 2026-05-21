import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import sharp from "sharp";
import defaultSkin from "@/lib/defaultSkin";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const url = new URL(req.url);
  const view = url.searchParams.get("view"); // "head" | null (full skin)

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      skinData: true,
      inventory: {
        where: { isEquipped: true },
        include: {
          item: {
            select: { skinOverlay: true },
          },
        },
      },
    },
  });

  const baseSkinData = user?.skinData ?? defaultSkin;

  const base64ToBuffer = (dataUrl: string): Buffer => {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    return Buffer.from(base64, "base64");
  };

  const baseBuffer = base64ToBuffer(baseSkinData);

  const overlays = (user?.inventory ?? [])
    .map((inv) => inv.item.skinOverlay)
    .filter((o): o is string => o !== null && o !== undefined);

  let finalBuffer: Buffer;

  if (overlays.length === 0) {
    finalBuffer = baseBuffer;
  } else {
    const compositeInputs = overlays.map((overlay) => ({
      input: base64ToBuffer(overlay),
      top: 0,
      left: 0,
    }));

    finalBuffer = await sharp(baseBuffer)
      .composite(compositeInputs)
      .png()
      .toBuffer();
  }

  // Head view: crop the front face region (x=8, y=8, 8x8) and scale up
  if (view === "head") {
    finalBuffer = await sharp(finalBuffer)
      .extract({ left: 8, top: 8, width: 8, height: 8 })
      .resize(64, 64, { kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();
  }

  return new NextResponse(new Uint8Array(finalBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}