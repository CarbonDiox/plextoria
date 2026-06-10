import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

const CDB_BASE = "https://content.luanti.org/api/packages";

// Host allowlist for custom download URLs. The orchestrator enforces the same
// check -- this is the friendly admin-facing guard.
function validateCustomUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    return { ok: false, error: "customDownloadUrl is not a valid URL." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "customDownloadUrl must use https." };
  }
  const allowedHosts = ["github.com", "raw.githubusercontent.com"];
  if (!allowedHosts.includes(parsed.hostname)) {
    return { ok: false, error: `customDownloadUrl host must be one of: ${allowedHosts.join(", ")}.` };
  }
  if (!parsed.pathname.startsWith("/Gameclusters/")) {
    return { ok: false, error: "customDownloadUrl path must start with /Gameclusters/." };
  }
  if (!parsed.pathname.toLowerCase().endsWith(".zip")) {
    return { ok: false, error: "customDownloadUrl must point to a .zip file." };
  }
  return { ok: true, url: parsed.toString() };
}

export async function GET() {
  const games = await prisma.approvedGame.findMany({
    where: { isEnabled: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(games);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const admin = await isAdmin(session.user.id);
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { cdbPackage, displayName, customDescription, sortOrder, customDownloadUrl } = await req.json();

  if (!cdbPackage || typeof cdbPackage !== "string") {
    return NextResponse.json({ error: "cdbPackage is required." }, { status: 400 });
  }

  // Validate slug format: "author/name"
  const parts = cdbPackage.trim().split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return NextResponse.json({ error: "cdbPackage must be in author/name format." }, { status: 400 });
  }

  // ---- Custom download URL path: bypass ContentDB entirely ----
  const hasCustomUrl = typeof customDownloadUrl === "string" && customDownloadUrl.trim().length > 0;

  if (hasCustomUrl) {
    const check = validateCustomUrl(customDownloadUrl);
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 422 });
    }
    const cleanUrl = check.url;

    // ContentDB metadata is unavailable for custom games, so these are required.
    if (!displayName || typeof displayName !== "string" || !displayName.trim()) {
      return NextResponse.json(
        { error: "Display name is required when using a custom download URL." },
        { status: 400 }
      );
    }
    if (!customDescription || typeof customDescription !== "string" || !customDescription.trim()) {
      return NextResponse.json(
        { error: "Description is required when using a custom download URL." },
        { status: 400 }
      );
    }

    const existing = await prisma.approvedGame.findUnique({
      where: { cdbPackage: cdbPackage.trim() },
    });

    let game;
    if (existing) {
      game = await prisma.approvedGame.update({
        where: { cdbPackage: cdbPackage.trim() },
        data: {
          displayName: displayName.trim(),
          cdbAuthor: parts[0],
          description: customDescription.trim(),
          thumbnailUrl: null,
          contentWarnings: [],
          isEnabled: true,
          sortOrder: sortOrder ?? existing.sortOrder,
          customDownloadUrl: cleanUrl,
        },
      });
    } else {
      game = await prisma.approvedGame.create({
        data: {
          cdbPackage: cdbPackage.trim(),
          cdbAuthor: parts[0],
          displayName: displayName.trim(),
          description: customDescription.trim(),
          thumbnailUrl: null,
          contentWarnings: [],
          sortOrder: sortOrder ?? 0,
          customDownloadUrl: cleanUrl,
        },
      });
    }

    // Trigger orchestrator to install from the custom URL
    try {
      const orchRes = await fetch(`${process.env.ORCHESTRATOR_URL}/install-game`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-orchestrator-secret": process.env.ORCHESTRATOR_SECRET!,
        },
        body: JSON.stringify({ cdbPackage: cdbPackage.trim(), customDownloadUrl: cleanUrl }),
        signal: AbortSignal.timeout(120000),
      });
      if (!orchRes.ok) {
        const orchData = await orchRes.json();
        console.error("[approved-games] Orchestrator install failed:", orchData.error);
      }
    } catch (err) {
      console.error("[approved-games] Orchestrator install error:", err);
    }

    return NextResponse.json({ ok: true, game, contentWarnings: [], versionWarning: null });
  }

  // ---- Standard ContentDB path ----

  // Fetch and validate from ContentDB
  let cdbData: Record<string, unknown>;
  try {
    const res = await fetch(`${CDB_BASE}/${parts[0]}/${parts[1]}/`, {
      headers: { "User-Agent": "Plextoria/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Package not found on ContentDB (HTTP ${res.status}).` },
        { status: 422 }
      );
    }
    cdbData = await res.json();
  } catch {
    return NextResponse.json(
      { error: "Failed to reach ContentDB. Check the slug and try again." },
      { status: 502 }
    );
  }

  // Type check
  if ((cdbData.type as string).toUpperCase() !== "GAME") {
    return NextResponse.json(
      { error: `Package type is "${cdbData.type}", not GAME. Only games can be approved.` },
      { status: 422 }
    );
  }

  // Approval check
  if ((cdbData.state as string) !== "APPROVED") {
    return NextResponse.json(
      { error: "This package is not approved on ContentDB and cannot be added." },
      { status: 422 }
    );
  }

  // Check engine version compatibility
  let versionWarning: string | null = null;
  try {
    const releasesRes = await fetch(`${CDB_BASE}/${parts[0]}/${parts[1]}/releases/`, {
      headers: { "User-Agent": "Plextoria/1.0" },
      signal: AbortSignal.timeout(5000),
    });
    if (releasesRes.ok) {
      const releases = await releasesRes.json() as Array<{
        min_minetest_version: { name: string } | null;
        max_minetest_version: { name: string } | null;
      }>;
      if (releases.length > 0) {
        const latest = releases[0];
        const min = latest.min_minetest_version?.name ?? null;
        const max = latest.max_minetest_version?.name ?? null;
        // Parse version string like "5.4" or "5.4.1" into [major, minor]
        const parseVer = (v: string) => v.split(".").map(Number);
        const TARGET = [5, 4];
        if (min) {
          const [minMaj, minMin] = parseVer(min);
          if (minMaj > TARGET[0] || (minMaj === TARGET[0] && minMin > TARGET[1])) {
            return NextResponse.json(
              { error: `Latest release requires Minetest ${min}+. Your server runs 5.4.1 -- this game is incompatible.` },
              { status: 422 }
            );
          }
        }
        if (max) {
          const [maxMaj, maxMin] = parseVer(max);
          if (maxMaj < TARGET[0] || (maxMaj === TARGET[0] && maxMin < TARGET[1])) {
            return NextResponse.json(
              { error: `Latest release only supports up to Minetest ${max}. Your server runs 5.4.1 -- this game is incompatible.` },
              { status: 422 }
            );
          }
        }
        if (!min && !max) {
          versionWarning = "Version compatibility unverified -- the author has not specified engine version requirements. Test this game on 5.4.1 before making it available to users.";
        }
      }
    }
  } catch {
    // Non-fatal
  }

  // Fetch cover image
  let thumbnailUrl: string | null = null;
  try {
    const ssRes = await fetch(`${CDB_BASE}/${parts[0]}/${parts[1]}/screenshots/`, {
      headers: { "User-Agent": "Plextoria/1.0" },
      signal: AbortSignal.timeout(5000),
    });
    if (ssRes.ok) {
      const screenshots = await ssRes.json() as Array<{ is_cover_image: boolean; url: string; approved: boolean }>;
      const cover = screenshots.find((s) => s.is_cover_image && s.approved) ?? screenshots.find((s) => s.approved);
      if (cover) thumbnailUrl = cover.url;
    }
  } catch {
    // Non-fatal -- thumbnail is optional
  }

  const contentWarnings = Array.isArray(cdbData.content_warnings)
    ? (cdbData.content_warnings as string[])
    : [];

  const existing = await prisma.approvedGame.findUnique({
    where: { cdbPackage: cdbPackage.trim() },
  });

  if (existing) {
    // Re-enable if it was disabled, and refresh metadata
    const updated = await prisma.approvedGame.update({
      where: { cdbPackage: cdbPackage.trim() },
      data: {
        displayName: displayName?.trim() || (cdbData.title as string),
        cdbAuthor: parts[0],
        description: customDescription?.trim() || (cdbData.short_description as string),
        thumbnailUrl,
        contentWarnings,
        isEnabled: true,
        sortOrder: sortOrder ?? existing.sortOrder,
        customDownloadUrl: null,
      },
    });
    return NextResponse.json({ ok: true, game: updated, contentWarnings, versionWarning });
  }

  const game = await prisma.approvedGame.create({
    data: {
      cdbPackage: cdbPackage.trim(),
      cdbAuthor: parts[0],
      displayName: displayName?.trim() || (cdbData.title as string),
      description: customDescription?.trim() || (cdbData.short_description as string),
      thumbnailUrl,
      contentWarnings,
      sortOrder: sortOrder ?? 0,
    },
  });

  // Trigger orchestrator to install the game
  try {
    const orchRes = await fetch(`${process.env.ORCHESTRATOR_URL}/install-game`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": process.env.ORCHESTRATOR_SECRET!,
      },
      body: JSON.stringify({ cdbPackage: cdbPackage.trim() }),
      signal: AbortSignal.timeout(120000),
    });
    if (!orchRes.ok) {
      const orchData = await orchRes.json();
      console.error("[approved-games] Orchestrator install failed:", orchData.error);
    }
  } catch (err) {
    console.error("[approved-games] Orchestrator install error:", err);
  }

  return NextResponse.json({ ok: true, game, contentWarnings, versionWarning });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const admin = await isAdmin(session.user.id);
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id is required." }, { status: 400 });

  await prisma.approvedGame.update({
    where: { id },
    data: { isEnabled: false },
  });

  return NextResponse.json({ ok: true });
}
