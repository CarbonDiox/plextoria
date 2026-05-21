import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import sharp from "sharp";
import defaultSkin from "@/lib/defaultSkin";

const SKIN_COLOR = [0xf5, 0xc9, 0x18];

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

function hexToRgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { skinColor, faceIndex } = await req.json();

  if (!skinColor || !/^#[0-9a-f]{6}$/i.test(skinColor))
    return NextResponse.json({ error: "Invalid skin color." }, { status: 400 });

  const [newR, newG, newB] = hexToRgb(skinColor);

  const base64 = defaultSkin.replace(/^data:image\/png;base64,/, "");
  const baseBuffer = Buffer.from(base64, "base64");

  const { data, info } = await sharp(baseBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W64 = info.width; // 64

  // Replace skin color pixels
  for (let i = 0; i < data.length; i += 4) {
    if (
      data[i] === SKIN_COLOR[0] &&
      data[i + 1] === SKIN_COLOR[1] &&
      data[i + 2] === SKIN_COLOR[2] &&
      data[i + 3] === 255
    ) {
      data[i] = newR;
      data[i + 1] = newG;
      data[i + 2] = newB;
    }
  }

  // Apply face preset to face region (x=8-15, y=8-15)
  const face = FACES[faceIndex ?? 0] ?? FACES[0];
  face.px.forEach((px, i) => {
    const fx = 8 + (i % 8);
    const fy = 8 + Math.floor(i / 8);
    const idx = (fy * W64 + fx) * 4;
    if (px) {
      const [r, g, b] = hexToRgb(px);
      data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
    } else {
      // Skin color for transparent face pixels
      data[idx] = newR; data[idx + 1] = newG; data[idx + 2] = newB; data[idx + 3] = 255;
    }
  });

  const recoloredBuffer = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  const skinData = `data:image/png;base64,${recoloredBuffer.toString("base64")}`;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { skinData },
  });

  return NextResponse.json({ ok: true });
}