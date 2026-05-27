import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import path from "path";

const MOD_STORAGE_ROOT = "/var/plextoria/mods";
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET!;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const secret = req.headers.get("x-plextoria-secret");
  if (!secret || secret !== INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const mods = await prisma.worldMod.findMany({
    where: {
      gameId: id,
      isEnabled: true,
    },
    select: {
      id: true,
      name: true,
      filePath: true,
    },
    orderBy: { uploadedAt: "asc" },
  });

  const result = mods.map((mod) => ({
    id: mod.id,
    name: mod.name,
    deliveredName: `user_${id.slice(0, 8)}_${mod.name}`,
    absolutePath: path.join(MOD_STORAGE_ROOT, mod.filePath),
  }));

  return NextResponse.json({ mods: result });
}
