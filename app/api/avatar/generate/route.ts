import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import sharp from "sharp";
import defaultSkin from "@/lib/defaultSkin";

const DEFAULT_SKIN_COLOR: [number, number, number] = [0xf5, 0xc9, 0x18];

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

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function base64ToBuffer(dataUrl: string): Buffer {
  return Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64");
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json();
  console.log("[generate] body:", JSON.stringify(body));
  const { skinColor, faceIndex, equippedSkinId } = body;

  if (!skinColor || !/^#[0-9a-f]{6}$/i.test(skinColor))
    return NextResponse.json({ error: "Invalid skin color." }, { status: 400 });

  const [newR, newG, newB] = hexToRgb(skinColor);

  // Step 1: always start from defaultSkin and recolor skin tone
  const baseBuffer = base64ToBuffer(defaultSkin);
  const { data, info } = await sharp(baseBuffer).raw().toBuffer({ resolveWithObject: true });
  const W64 = info.width;

  for (let i = 0; i < data.length; i += 4) {
    if (
      data[i]     === DEFAULT_SKIN_COLOR[0] &&
      data[i + 1] === DEFAULT_SKIN_COLOR[1] &&
      data[i + 2] === DEFAULT_SKIN_COLOR[2] &&
      data[i + 3] === 255
    ) {
      data[i] = newR; data[i + 1] = newG; data[i + 2] = newB;
    }
  }

  // Step 2: apply face preset
  const face = FACES[faceIndex ?? 0] ?? FACES[0];
  face.px.forEach((px, i) => {
    const fx = 8 + (i % 8);
    const fy = 8 + Math.floor(i / 8);
    const idx = (fy * W64 + fx) * 4;
    if (px) {
      const [r, g, b] = hexToRgb(px);
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
    } else {
      data[idx] = newR; data[idx + 1] = newG; data[idx + 2] = newB; data[idx + 3] = 255;
    }
  });

  let recoloredBuffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  }).png().toBuffer();

  // Step 3: if a preset skin is equipped, composite its non-skin-tone pixels on top
  if (equippedSkinId) {
    const skinItem = await prisma.shopItem.findUnique({
      where: { id: equippedSkinId },
      select: { skinOverlay: true },
    });

    if (skinItem?.skinOverlay) {
      const presetBuffer = base64ToBuffer(skinItem.skinOverlay);
      const { data: presetData, info: presetInfo } = await sharp(presetBuffer)
        .raw()
        .toBuffer({ resolveWithObject: true });

      // Sample the preset skin's skin tone color at x=0,y=8
      const sampleIdx = (8 * presetInfo.width + 0) * 4;
      const presetSkinR = presetData[sampleIdx];
      const presetSkinG = presetData[sampleIdx + 1];
      const presetSkinB = presetData[sampleIdx + 2];

      // Build a mask image: only pixels that are NOT the preset skin tone
      // and NOT transparent are kept -- these are the clothing/hair pixels
      const maskData = Buffer.alloc(presetData.length, 0);
      for (let i = 0; i < presetData.length; i += 4) {
        const r = presetData[i], g = presetData[i+1], b = presetData[i+2], a = presetData[i+3];
        if (a === 0) continue; // transparent -- skip
        if (r === presetSkinR && g === presetSkinG && b === presetSkinB) continue; // skin tone -- skip
        // Skip face region so user's chosen face preset always wins
        const pixelX = (i / 4) % presetInfo.width;
        const pixelY = Math.floor((i / 4) / presetInfo.width);
        if (pixelX >= 8 && pixelX < 16 && pixelY >= 8 && pixelY < 16) continue;
        maskData[i] = r; maskData[i+1] = g; maskData[i+2] = b; maskData[i+3] = a;
      }

      const maskBuffer = await sharp(maskData, {
        raw: { width: presetInfo.width, height: presetInfo.height, channels: 4 },
      }).png().toBuffer();

      recoloredBuffer = await sharp(recoloredBuffer)
        .composite([{ input: maskBuffer, top: 0, left: 0 }])
        .png()
        .toBuffer();
    }
  }

  const skinData = `data:image/png;base64,${recoloredBuffer.toString("base64")}`;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { skinData },
  });

  return NextResponse.json({ ok: true });
}
