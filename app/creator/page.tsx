import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import SubmitWorldButton from "@/components/SubmitWorldButton";
import { PlayButton } from "@/app/components/PlayButton";
import { WorldSettings } from "@/components/WorldSettings";
import { WorldPrivacyToggle } from "@/components/WorldPrivacyToggle";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

interface WorldConfig {
  creativeMode: boolean;
  pvp: boolean;
  damage: boolean;
  fallDamage: boolean;
  timeSpeed: number;
  maxUsers: number;
  defaultPrivs: string;
  visitorInteract: boolean;
  mapgen: "FLAT" | "TERRAIN";
}

async function getWorldConfig(gameId: string): Promise<WorldConfig> {
  const defaults: WorldConfig = {
    creativeMode: false,
    pvp: true,
    damage: true,
    fallDamage: true,
    timeSpeed: 72,
    maxUsers: 15,
    defaultPrivs: "interact, shout",
    visitorInteract: true,
    mapgen: "FLAT",
  };
  try {
    const res = await fetch(
      `${ORCHESTRATOR_URL}/world/config/get?gameId=${gameId}`,
      {
        headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
        cache: "no-store",
      }
    );
    if (!res.ok) return defaults;
    const data = await res.json();
    return {
      creativeMode:   data.creativeMode ?? defaults.creativeMode,
      pvp:            data.pvp ?? defaults.pvp,
      damage:         data.damage ?? defaults.damage,
      fallDamage:     typeof data.fallDamage === "boolean" ? data.fallDamage : defaults.fallDamage,
      timeSpeed:      typeof data.timeSpeed === "number" ? data.timeSpeed : defaults.timeSpeed,
      maxUsers:       typeof data.maxUsers === "number" ? data.maxUsers : defaults.maxUsers,
      defaultPrivs:   typeof data.defaultPrivs === "string" ? data.defaultPrivs : defaults.defaultPrivs,
      visitorInteract: typeof data.visitorInteract === "boolean" ? data.visitorInteract : defaults.visitorInteract,
      mapgen:         data.mapgen === "TERRAIN" ? "TERRAIN" : "FLAT",
    };
  } catch {
    return defaults;
  }
}

export default async function CreatorPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const worlds = await prisma.game.findMany({
    where: {
      developers: {
        some: { userId: session.user.id },
      },
    },
    include: {
      developers: {
        where: { role: "OWNER" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const worldConfigs = await Promise.all(
    worlds.map((w) => getWorldConfig(w.id))
  );

  const statusBadge = (status: string) => {
    switch (status) {
      case "LIVE":
        return "bg-[#2d1a0a] text-[#f97316] border border-[#f9731628]";
      case "PENDING_REVIEW":
        return "bg-[#1a1c0a] text-[#639922] border border-[#3b6d1128]";
      case "DRAFT":
        return "bg-[#1e1c2a] text-[#9490b0] border border-[#2d2b3e]";
      case "REJECTED":
        return "bg-[#200e0e] text-[#e24b4a] border border-[#e24b4a28]";
      case "SUSPENDED":
        return "bg-[#200e0e] text-[#e24b4a] border border-[#e24b4a28]";
      default:
        return "bg-[#1e1c2a] text-[#9490b0] border border-[#2d2b3e]";
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0]">
          Creator Dashboard
        </h1>
        <Link
          href="/publish"
          className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg"
        >
          + Create a world
        </Link>
      </div>

      {worlds.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-8 text-center">
          <div className="text-[32px] mb-3">🌍</div>
          <div className="text-[14px] font-medium text-[#e8e6f0] mb-2">
            No worlds yet
          </div>
          <div className="text-[12px] text-[#9490b0] mb-4">
            Create your first world to start seeing stats here.
          </div>
          <Link
            href="/publish"
            className="bg-[#f97316] text-white text-[11px] font-medium px-4 py-2 rounded-lg inline-block"
          >
            Create a world
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {worlds.map((world, i) => {
            const isOwner = world.developers[0]?.userId === session.user.id;
            const canPlay = world.status !== "SUSPENDED";
            const config = worldConfigs[i];
            return (
              <div
                key={world.id}
                className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
                      {world.title}
                    </div>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-medium ${statusBadge(world.status)}`}
                    >
                      {world.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  {canPlay && <PlayButton gameId={world.id} />}
                </div>

                {world.status === "SUSPENDED" && (
                  <div className="bg-[#200e0e] border border-[#e24b4a28] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-4">
                    This world has been suspended by staff. Contact support if you believe this is a mistake.
                  </div>
                )}

                {world.status === "REJECTED" && (
                  <div className="bg-[#200e0e] border border-[#e24b4a28] rounded-lg px-3 py-2 text-[11px] text-[#e24b4a] mb-4">
                    This world was not approved for public listing. You can still play it privately, or re-submit after making changes.
                  </div>
                )}

                {world.status === "PENDING_REVIEW" && (
                  <div className="bg-[#1a1c0a] border border-[#3b6d1128] rounded-lg px-3 py-2 text-[11px] text-[#639922] mb-4">
                    This world is under review by staff. You can still play it privately while you wait.
                  </div>
                )}

                {world.status === "DRAFT" && (
                  <div className="bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[11px] text-[#9490b0] mb-4">
                    This world is private. Only you can join it. Submit it for review when you&apos;re ready to go public.
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { value: world.totalPlays.toString(), label: "Total plays" },
                    { value: world.ratingCount > 0 ? world.ratingAvg.toString() : "-", label: "Rating" },
                    { value: "0", label: "Playing now" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="bg-[#0d0d12] border border-[#2d2b3e] rounded-lg p-2 text-center"
                    >
                      <div className="text-[16px] font-medium text-[#f97316]">
                        {stat.value}
                      </div>
                      <div className="text-[10px] text-[#9490b0] mt-0.5">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2 mb-4">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Edit listing", icon: "✏️" },
                      { label: "Update thumbnail", icon: "🖼️" },
                      { label: "View reviews", icon: "💬" },
                      { label: "In-game shop", icon: "✦" },
                    ].map((action) => (
                      <button
                        key={action.label}
                        className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-3 py-2.5 rounded-lg text-left flex items-center gap-2"
                      >
                        <span>{action.icon}</span> {action.label}
                      </button>
                    ))}
                    <Link
                      href={`/worlds/${world.id}/manage`}
                      className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[12px] px-3 py-2.5 rounded-lg text-left flex items-center gap-2 hover:border-[#f97316] hover:text-[#f97316] transition-colors"
                    >
                      <span>🧩</span> Manage mods
                    </Link>
                  </div>

                  {isOwner && (world.status === "DRAFT" || world.status === "REJECTED") && (
                    <SubmitWorldButton
                      gameId={world.id}
                      hasPlexstarShop={world.hasPlexstarShop}
                      isResubmit={world.status === "REJECTED"}
                    />
                  )}
                </div>

                {isOwner && (
                  <div className="flex flex-col gap-2">
                    <WorldSettings
                      gameId={world.id}
                      initialCreativeMode={config.creativeMode}
                      initialPvp={config.pvp}
                      initialDamage={config.damage}
                      initialFallDamage={config.fallDamage}
                      initialTimeSpeed={config.timeSpeed}
                      initialMaxUsers={config.maxUsers}
                      initialDefaultPrivs={config.defaultPrivs}
                      initialVisitorInteract={config.visitorInteract}
                      initialMapgen={config.mapgen}
                      disabled={world.status === "SUSPENDED"}
                    />
                    {world.status === "LIVE" && (
                      <WorldPrivacyToggle
                        gameId={world.id}
                        initialIsPrivate={world.isPrivate}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
