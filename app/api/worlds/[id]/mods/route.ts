import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import AdmZip from "adm-zip";
import fs from "fs";
import path from "path";

const MOD_STORAGE_ROOT = "/var/plextoria/mods";
const MAX_MOD_ZIP_SIZE = 500 * 1024; // 500KB per upload
const MAX_TOTAL_UNCOMPRESSED_PER_WORLD = 5 * 1024 * 1024; // 5MB total uncompressed across all mods
const ADMIN_MOD_CAP = 30;

const ALLOWED_EXTENSIONS = new Set([".lua", ".png", ".ogg", ".wav"]);
const ALLOWED_FILENAMES = new Set(["mod.conf", "depends.txt", "description.txt"]);

const DANGEROUS_LUA_PATTERNS: RegExp[] = [
  /os\.execute/,
  /os\.exit/,
  /os\.rename/,
  /os\.remove/,
  /io\.open/,
  /io\.write/,
  /io\.read/,
  /io\.close/,
  /io\.lines/,
  /io\.popen/,
  /loadstring/,
  /\bload\s*\(/,
  /rawset\s*\(/,
  /rawget\s*\(/,
  /debug\./,
  /package\./,
  /\brequire\s*\(/,
  /\bdofile\s*\(/,
  /\bloadfile\s*\(/,
];

function getModLimit(
  badges: { badge: { slug: string } }[],
  admin: boolean
): number {
  if (admin) return ADMIN_MOD_CAP;
  const slugs = new Set(badges.map((b) => b.badge.slug));
  if (slugs.has("outrageous-builders-club")) return 7;
  if (slugs.has("turbo-builders-club")) return 5;
  if (slugs.has("builders-club")) return 3;
  return 1;
}

function sanitizeModName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}

function detectZipPrefix(entries: AdmZip.IZipEntry[]): string {
  const nonDirEntries = entries.filter((e) => !e.isDirectory);
  if (nonDirEntries.length === 0) return "";
  const parts = nonDirEntries[0].entryName.split("/");
  if (parts.length < 2) return "";
  const root = parts[0];
  const allShareRoot = nonDirEntries.every((e) =>
    e.entryName.startsWith(root + "/")
  );
  return allShareRoot ? root + "/" : "";
}

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const game = await prisma.game.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      developers: { where: { role: "OWNER" }, select: { userId: true } },
      mods: {
        orderBy: { uploadedAt: "desc" },
        select: {
          id: true,
          name: true,
          displayName: true,
          fileSize: true,
          isEnabled: true,
          uploadedAt: true,
        },
      },
    },
  });

  if (!game) {
    return NextResponse.json({ error: "World not found" }, { status: 404 });
  }

  const admin = await isAdmin(session.user.id);
  const isOwner = game.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ mods: game.mods });
}

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const game = await prisma.game.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      status: true,
      developers: { where: { role: "OWNER" }, select: { userId: true } },
      mods: { select: { fileSize: true } },
    },
  });

  if (!game) {
    return NextResponse.json({ error: "World not found" }, { status: 404 });
  }

  const admin = await isAdmin(session.user.id);
  const isOwner = game.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (game.status === "SUSPENDED") {
    return NextResponse.json(
      { error: "Cannot upload mods to a suspended world" },
      { status: 403 }
    );
  }

  const userBadges = await prisma.userBadge.findMany({
    where: { userId: session.user.id },
    select: { badge: { select: { slug: true } } },
  });

  const modLimit = getModLimit(userBadges, admin);
  const currentModCount = await prisma.worldMod.count({
    where: { gameId: params.id },
  });

  if (currentModCount >= modLimit) {
    return NextResponse.json(
      {
        error: `Mod limit reached. Your plan allows ${modLimit} mod${modLimit === 1 ? "" : "s"} per world.`,
      },
      { status: 403 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  const displayName = formData.get("displayName") as string | null;

  if (!file || !displayName) {
    return NextResponse.json(
      { error: "Missing file or displayName" },
      { status: 400 }
    );
  }

  const trimmedDisplayName = displayName.trim();
  if (!trimmedDisplayName || trimmedDisplayName.length > 100) {
    return NextResponse.json(
      { error: "Display name must be between 1 and 100 characters" },
      { status: 400 }
    );
  }

  if (!file.name.endsWith(".zip")) {
    return NextResponse.json(
      { error: "Only .zip files are accepted" },
      { status: 400 }
    );
  }

  if (file.size > MAX_MOD_ZIP_SIZE) {
    return NextResponse.json(
      { error: "Mod zip exceeds the 500KB size limit" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let zip: AdmZip;
  try {
    zip = new AdmZip(buffer);
  } catch {
    return NextResponse.json(
      { error: "Invalid or corrupt zip file" },
      { status: 400 }
    );
  }

  const entries = zip.getEntries();

  if (entries.length === 0) {
    return NextResponse.json({ error: "Zip file is empty" }, { status: 400 });
  }

  const prefix = detectZipPrefix(entries);

  const uncompressedSize = entries
    .filter((e) => !e.isDirectory)
    .reduce((sum, e) => sum + e.header.size, 0);

  const currentTotalSize = game.mods.reduce((sum, m) => sum + m.fileSize, 0);
  if (currentTotalSize + uncompressedSize > MAX_TOTAL_UNCOMPRESSED_PER_WORLD) {
    return NextResponse.json(
      { error: "This mod would exceed the 5MB total mod storage limit for this world" },
      { status: 400 }
    );
  }

  const hasModConf = entries.some((e) => {
    if (e.isDirectory) return false;
    const relativePath = e.entryName.startsWith(prefix)
      ? e.entryName.slice(prefix.length)
      : e.entryName;
    return relativePath === "mod.conf";
  });

  if (!hasModConf) {
    return NextResponse.json(
      { error: "Mod must contain a mod.conf file at its root" },
      { status: 400 }
    );
  }

  for (const entry of entries) {
    if (entry.isDirectory) continue;

    const relativePath = entry.entryName.startsWith(prefix)
      ? entry.entryName.slice(prefix.length)
      : entry.entryName;

    const filename = path.basename(relativePath);
    const ext = path.extname(filename).toLowerCase();

    const allowed =
      ALLOWED_EXTENSIONS.has(ext) || ALLOWED_FILENAMES.has(filename);

    if (!allowed) {
      return NextResponse.json(
        { error: `Disallowed file type: ${filename}` },
        { status: 400 }
      );
    }

    if (ext === ".lua") {
      const source = entry.getData().toString("utf-8");
      for (const pattern of DANGEROUS_LUA_PATTERNS) {
        if (pattern.test(source)) {
          return NextResponse.json(
            {
              error: `Mod contains disallowed Lua code in ${filename}. Check for restricted functions.`,
            },
            { status: 400 }
          );
        }
      }
    }

    if (filename === "depends.txt") {
      const contents = entry.getData().toString("utf-8").toLowerCase();
      if (contents.includes("plextoria_core")) {
        return NextResponse.json(
          { error: "Mods may not declare a dependency on plextoria_core" },
          { status: 400 }
        );
      }
    }
  }

  const modName = sanitizeModName(trimmedDisplayName);
  if (!modName) {
    return NextResponse.json(
      { error: "Display name produces an invalid mod name. Use letters, numbers, or underscores." },
      { status: 400 }
    );
  }

  const existing = await prisma.worldMod.findUnique({
    where: { gameId_name: { gameId: params.id, name: modName } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "A mod with this name already exists on this world" },
      { status: 409 }
    );
  }

  const modDir = path.join(MOD_STORAGE_ROOT, params.id, modName);

  try {
    fs.mkdirSync(modDir, { recursive: true });

    for (const entry of entries) {
      if (entry.isDirectory) continue;

      const relativePath = entry.entryName.startsWith(prefix)
        ? entry.entryName.slice(prefix.length)
        : entry.entryName;

      const destPath = path.resolve(modDir, relativePath);

      if (!destPath.startsWith(modDir + path.sep) && destPath !== modDir) {
        fs.rmSync(modDir, { recursive: true, force: true });
        return NextResponse.json(
          { error: "Mod zip contains invalid file paths" },
          { status: 400 }
        );
      }

      const destDir = path.dirname(destPath);
      fs.mkdirSync(destDir, { recursive: true });
      fs.writeFileSync(destPath, entry.getData());
    }
  } catch (err) {
    console.error("Mod extraction failed:", err);
    fs.rmSync(modDir, { recursive: true, force: true });
    return NextResponse.json(
      { error: "Failed to store mod files" },
      { status: 500 }
    );
  }

  const filePath = path.join(params.id, modName);

  const mod = await prisma.worldMod.create({
    data: {
      gameId: params.id,
      name: modName,
      displayName: trimmedDisplayName,
      filePath,
      fileSize: uncompressedSize,
    },
    select: {
      id: true,
      name: true,
      displayName: true,
      fileSize: true,
      isEnabled: true,
      uploadedAt: true,
    },
  });

  return NextResponse.json({ mod }, { status: 201 });
}
