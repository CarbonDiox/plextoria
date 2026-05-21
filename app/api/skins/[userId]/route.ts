import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import sharp from "sharp";
import defaultSkin from "@/lib/defaultSkin";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;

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

  // Use user's skin or fall back to default
  const baseSkinData = user?.skinData ?? defaultSkin;

  // Strip the data URL prefix to get raw base64
  const base64ToBuffer = (dataUrl: string): Buffer => {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    return Buffer.from(base64, "base64");
  };

  const baseBuffer = base64ToBuffer(baseSkinData);

  // Collect overlays from equipped items that have one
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

  return new NextResponse(new Uint8Array(finalBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
    },
  });
}