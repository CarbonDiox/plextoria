import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import fs from "fs";
import path from "path";

const MOD_STORAGE_ROOT = "/var/plextoria/mods";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string; modId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mod = await prisma.worldMod.findUnique({
    where: { id: params.modId },
    include: {
      game: {
        select: {
          id: true,
          developers: { where: { role: "OWNER" }, select: { userId: true } },
        },
      },
    },
  });

  if (!mod || mod.gameId !== params.id) {
    return NextResponse.json({ error: "Mod not found" }, { status: 404 });
  }

  const admin = await isAdmin(session.user.id);
  const isOwner = mod.game.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  if (typeof body.isEnabled !== "boolean") {
    return NextResponse.json({ error: "isEnabled must be a boolean" }, { status: 400 });
  }

  const updated = await prisma.worldMod.update({
    where: { id: params.modId },
    data: { isEnabled: body.isEnabled },
    select: {
      id: true,
      name: true,
      displayName: true,
      fileSize: true,
      isEnabled: true,
      uploadedAt: true,
    },
  });

  return NextResponse.json({ mod: updated });
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string; modId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const mod = await prisma.worldMod.findUnique({
    where: { id: params.modId },
    include: {
      game: {
        select: {
          id: true,
          developers: { where: { role: "OWNER" }, select: { userId: true } },
        },
      },
    },
  });

  if (!mod || mod.gameId !== params.id) {
    return NextResponse.json({ error: "Mod not found" }, { status: 404 });
  }

  const admin = await isAdmin(session.user.id);
  const isOwner = mod.game.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Delete files from disk first
  const modDir = path.join(MOD_STORAGE_ROOT, params.id, mod.name);
  try {
    fs.rmSync(modDir, { recursive: true, force: true });
  } catch (err) {
    console.error("Failed to delete mod directory:", err);
    // Don't block the DB delete if the directory is already gone
  }

  await prisma.worldMod.delete({ where: { id: params.modId } });

  return NextResponse.json({ success: true });
}
