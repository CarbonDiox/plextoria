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
  const view = url.searchParams.get("view"); // "head" | "body" | null (full skin)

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

  // Body view: composite body parts into a front-facing paper-doll render
  if (view === "body") {
    const extract = async (left: number, top: number, width: number, height: number) =>
      sharp(finalBuffer).extract({ left, top, width, height }).png().toBuffer();

    const [headBuf, torsoBuf, rArmBuf, lArmBuf, rLegBuf, lLegBuf] = await Promise.all([
      extract(8, 8, 8, 8),   // head front
      extract(20, 20, 8, 12), // torso front
      extract(44, 20, 4, 12), // right arm front (appears on left side)
      extract(36, 52, 4, 12), // left arm front (appears on right side)
      extract(4, 20, 4, 12),  // right leg front (appears on left side)
      extract(20, 52, 4, 12), // left leg front (appears on right side)
    ]);

    // Build 16x32 transparent canvas and composite parts
    const canvas = await sharp({
      create: { width: 16, height: 32, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    }).png().toBuffer();

    const bodyBuf = await sharp(canvas)
      .composite([
        { input: headBuf, top: 0, left: 4 },   // head centered
        { input: torsoBuf, top: 8, left: 4 },  // torso
        { input: rArmBuf, top: 8, left: 0 },   // right arm (left side)
        { input: lArmBuf, top: 8, left: 12 },  // left arm (right side)
        { input: rLegBuf, top: 20, left: 4 },  // right leg (left side)
        { input: lLegBuf, top: 20, left: 8 },  // left leg (right side)
      ])
      .png()
      .toBuffer();

    // Scale up 8x with nearest-neighbor to preserve pixels
    finalBuffer = await sharp(bodyBuf)
      .resize(128, 256, { kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();
  }

  return new NextResponse(new Uint8Array(finalBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=5, stale-while-revalidate=10",
    },
  });
}