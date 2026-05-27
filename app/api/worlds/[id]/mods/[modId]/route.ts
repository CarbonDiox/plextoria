import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import fs from "fs";
import path from "path";

const MOD_STORAGE_ROOT = "/var/plextoria/mods";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; modId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, modId } = await params;

  const mod = await prisma.worldMod.findUnique({
    where: { id: modId },
    include: {
      game: {
        select: {
          id: true,
          developers: { where: { role: "OWNER" }, select: { userId: true } },
        },
      },
    },
  });

  if (!mod || mod.gameId !== id) {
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
    where: { id: modId },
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
  { params }: { params: Promise<{ id: string; modId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, modId } = await params;

  const mod = await prisma.worldMod.findUnique({
    where: { id: modId },
    include: {
      game: {
        select: {
          id: true,
          developers: { where: { role: "OWNER" }, select: { userId: true } },
        },
      },
    },
  });

  if (!mod || mod.gameId !== id) {
    return NextResponse.json({ error: "Mod not found" }, { status: 404 });
  }

  const admin = await isAdmin(session.user.id);
  const isOwner = mod.game.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const modDir = path.join(MOD_STORAGE_ROOT, id, mod.name);
  try {
    fs.rmSync(modDir, { recursive: true, force: true });
  } catch (err) {
    console.error("Failed to delete mod directory:", err);
  }

  await prisma.worldMod.delete({ where: { id: modId } });

  return NextResponse.json({ success: true });
}
