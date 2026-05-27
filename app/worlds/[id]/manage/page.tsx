import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { WorldModsManager } from "@/components/WorldModsManager";

const MEMBERSHIP_MOD_LIMITS: Record<string, number> = {
  OBC: 7,
  TBC: 5,
  BC: 3,
};
const DEFAULT_MOD_LIMIT = 1;
const ADMIN_MOD_LIMIT = -1; // -1 = unlimited in UI

const STAFF_BADGE_SLUGS = new Set([
  "administrator",
  "super-moderator",
  "moderator",
  "trainee",
]);

function getModLimit(
  badges: { badge: { slug: string } }[],
  membership: { tier: string } | null,
  admin: boolean
): number {
  if (admin) return ADMIN_MOD_LIMIT;
  const slugs = new Set(badges.map((b) => b.badge.slug));
  for (const slug of slugs) {
    if (STAFF_BADGE_SLUGS.has(slug)) return ADMIN_MOD_LIMIT;
  }
  if (membership) {
    return MEMBERSHIP_MOD_LIMITS[membership.tier] ?? DEFAULT_MOD_LIMIT;
  }
  return DEFAULT_MOD_LIMIT;
}

export default async function WorldManagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const world = await prisma.game.findUnique({
    where: { id },
    include: {
      developers: {
        where: { role: "OWNER" },
        select: { userId: true },
      },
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

  if (!world) return notFound();

  const admin = await isAdmin(session.user.id);
  const isOwner = world.developers.some((d) => d.userId === session.user.id);

  if (!isOwner && !admin) return notFound();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      badges: { select: { badge: { select: { slug: true } } } },
      membership: { select: { tier: true } },
    },
  });

  const modLimit = getModLimit(
    user?.badges ?? [],
    user?.membership ?? null,
    admin
  );

  const mods = world.mods.map((m) => ({
    ...m,
    uploadedAt: m.uploadedAt.toISOString(),
  }));

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <Link
        href={`/worlds/${id}`}
        className="text-[11px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors mb-4 inline-block"
      >
        &larr; Back to world
      </Link>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-[18px] font-medium text-[#e8e6f0]">
            {world.title}
          </h1>
          <div className="text-[11px] text-[#9490b0] mt-0.5">
            Creator dashboard
          </div>
        </div>
        <span
          className={`text-[9px] px-2 py-0.5 rounded border ${
            world.status === "LIVE"
              ? "bg-[#2d1a0a] text-[#f97316] border-[#f9731628]"
              : world.status === "PENDING_REVIEW"
              ? "bg-[#1a1c0a] text-[#639922] border-[#3b6d1128]"
              : "bg-[#1e1c2a] text-[#9490b0] border-[#2d2b3e]"
          }`}
        >
          {world.status === "PENDING_REVIEW"
            ? "Pending"
            : world.status.charAt(0) + world.status.slice(1).toLowerCase()}
        </span>
      </div>

      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-1 mb-4 flex gap-1">
        <button className="flex-1 text-[11px] font-medium text-[#e8e6f0] bg-[#2d2b3e] rounded-lg py-2">
          Mods
        </button>
      </div>

      <WorldModsManager
        gameId={id}
        initialMods={mods}
        modLimit={modLimit}
      />
    </div>
  );
}
