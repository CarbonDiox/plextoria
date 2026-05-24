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
  const view = url.searchParams.get("view");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      skinData: true,
      inventory: {
        where: { isEquipped: true },
        include: {
          item: {
            select: { skinOverlay: true, category: true },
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

  // SKIN items are already baked into skinData by the generate route -- exclude them here
  const overlays = (user?.inventory ?? [])
    .filter((inv) => (inv.item.category as string) !== "SKIN")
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

  if (view === "head") {
    finalBuffer = await sharp(finalBuffer)
      .extract({ left: 8, top: 8, width: 8, height: 8 })
      .resize(64, 64, { kernel: sharp.kernel.nearest })
      .png()
      .toBuffer();
  }

  if (view === "body") {
    const extract = async (left: number, top: number, width: number, height: number) =>
      sharp(finalBuffer).extract({ left, top, width, height }).png().toBuffer();

    const [headBuf, torsoBuf, rArmBuf, rLegBuf] = await Promise.all([
      extract(8,  8,  8, 8),
      extract(20, 20, 8, 12),
      extract(44, 20, 4, 12),
      extract(4,  20, 4, 12),
    ]);

    const lArmBuf = rArmBuf;
    const lLegBuf = rLegBuf;

    const canvas = await sharp({
      create: { width: 16, height: 32, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    }).png().toBuffer();

    const bodyBuf = await sharp(canvas)
      .composite([
        { input: headBuf,  top: 0,  left: 4  },
        { input: torsoBuf, top: 8,  left: 4  },
        { input: rArmBuf,  top: 8,  left: 0  },
        { input: lArmBuf,  top: 8,  left: 12 },
        { input: rLegBuf,  top: 20, left: 4  },
        { input: lLegBuf,  top: 20, left: 8  },
      ])
      .png()
      .toBuffer();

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
