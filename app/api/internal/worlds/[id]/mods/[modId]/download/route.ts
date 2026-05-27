import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import AdmZip from "adm-zip";
import fs from "fs";
import path from "path";

const MOD_STORAGE_ROOT = "/var/plextoria/mods";
const INTERNAL_API_SECRET = process.env.INTERNAL_API_SECRET!;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; modId: string }> }
) {
  const secret = req.headers.get("x-plextoria-secret");
  if (!secret || secret !== INTERNAL_API_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, modId } = await params;

  const mod = await prisma.worldMod.findUnique({
    where: { id: modId },
    select: { id: true, name: true, gameId: true, filePath: true, isEnabled: true },
  });

  if (!mod || mod.gameId !== id) {
    return NextResponse.json({ error: "Mod not found" }, { status: 404 });
  }

  if (!mod.isEnabled) {
    return NextResponse.json({ error: "Mod is disabled" }, { status: 403 });
  }

  const modDir = path.join(MOD_STORAGE_ROOT, mod.filePath);
  if (!fs.existsSync(modDir)) {
    return NextResponse.json({ error: "Mod files not found on disk" }, { status: 404 });
  }

  try {
    const zip = new AdmZip();
    zip.addLocalFolder(modDir);
    const buffer = zip.toBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${mod.name}.zip"`,
        "Content-Length": String(buffer.length),
      },
    });
  } catch (err) {
    console.error("Mod zip creation failed:", err);
    return NextResponse.json({ error: "Failed to package mod" }, { status: 500 });
  }
}
