import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import sharp from "sharp";
import defaultSkin from "@/lib/defaultSkin";

const SKIN_COLOR = [0xf5, 0xc9, 0x18]; // #f5c918

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { skinColor } = await req.json();
  if (!skinColor || !/^#[0-9a-f]{6}$/i.test(skinColor))
    return NextResponse.json({ error: "Invalid skin color." }, { status: 400 });

  const newR = parseInt(skinColor.slice(1, 3), 16);
  const newG = parseInt(skinColor.slice(3, 5), 16);
  const newB = parseInt(skinColor.slice(5, 7), 16);

  const base64 = defaultSkin.replace(/^data:image\/png;base64,/, "");
  const baseBuffer = Buffer.from(base64, "base64");

  // Get raw pixel data
  const { data, info } = await sharp(baseBuffer)
    .raw()
    .toBuffer({ resolveWithObject: true });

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
