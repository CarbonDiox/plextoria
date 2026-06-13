import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

const categoryEmoji: Record<string, string> = {
  SANDBOX: "🟫", BUILDING: "🏗️", ADVENTURE: "🗺️", SURVIVAL: "🌲",
  ROLEPLAY: "🎭", RPG: "⚔️", ACTION: "💥", RACING: "🏎️",
  HORROR: "👁️", TYCOON: "💰", PARKOUR: "🏃", PUZZLE: "🧩",
};

const categoryColors: Record<string, { bg: string; color: string }> = {
  SANDBOX: { bg: "#1c1200", color: "#ba7517" },
  BUILDING: { bg: "#1a1200", color: "#d4a017" },
  ADVENTURE: { bg: "#0a1a0a", color: "#3b6d11" },
  SURVIVAL: { bg: "#0a1a0a", color: "#1d9e75" },
  ROLEPLAY: { bg: "#1c1200", color: "#ba7517" },
  RPG: { bg: "#110e22", color: "#7f77dd" },
  ACTION: { bg: "#0e1d34", color: "#378add" },
  RACING: { bg: "#1a0e0e", color: "#e24b4a" },
  HORROR: { bg: "#100e20", color: "#534ab7" },
  TYCOON: { bg: "#1a1a0a", color: "#d4a017" },
  PARKOUR: { bg: "#0a1a1a", color: "#1d9e75" },
  PUZZLE: { bg: "#1a0a1a", color: "#7f77dd" },
};

export default async function Home() {
  const session = await auth();

  if (session?.user?.needsSetup) {
    redirect("/setup");
  }

  const [userCount, worldCount, privateWorldCount, activeSessions, featuredWorlds] = await Promise.all([
    prisma.user.count(),
    prisma.game.count({ where: { status: "LIVE" } }),
    prisma.game.count({ where: { status: { not: "LIVE" } } }),
    prisma.gameSession.count({ where: { endedAt: null } }),
    prisma.game.findMany({
      where: { isFeatured: true, status: "LIVE" },
      take: 3,
      include: {
        developers: {
          where: { role: "OWNER" },
          include: { user: { select: { username: true } } },
        },
        _count: {
          select: { sessions: { where: { endedAt: null } } },
        },
      },
    }),
  ]);

  return (
    <div className="flex flex-col items-center">
      {/* Hero */}
      <div className="text-center px-4 py-16 max-w-2xl">
        <div className="inline-block bg-[#7c3f0f33] border border-[#f9731630] text-[#f97316] text-[11px] px-3 py-1 rounded-full mb-4">
          Early Access · Join for free
        </div>
        <h1 className="text-4xl font-medium text-[#e8e6f0] mb-4 leading-tight">
          Create. Play. Explore.
        </h1>
        <p className="text-[#9490b0] text-[15px] leading-relaxed mb-8 max-w-md mx-auto">
          A browser-based platform where anyone can build and share their own
          voxel worlds - no downloads required.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/games"
            className="bg-[#f97316] text-white text-[13px] font-medium px-5 py-2 rounded-lg"
          >
            Browse worlds
          </Link>
          {!session && (
            <Link
              href="/api/auth/signin"
              className="bg-[#1e1c2a] text-[#e8e6f0] border border-[#2d2b3e] text-[13px] px-5 py-2 rounded-lg"
            >
              Create account
            </Link>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 w-full max-w-2xl px-4 mb-12">
        {[
          { value: userCount.toLocaleString(), label: "Registered users" },
          { value: worldCount.toLocaleString(), label: "Community worlds" },
          { value: privateWorldCount.toLocaleString(), label: "Private worlds" },
          { value: activeSessions.toLocaleString(), label: "Playing now" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#16151f] border border-[#2d2b3e] rounded-lg p-3 text-center"
          >
            <div className="text-[18px] font-medium text-[#f97316]">
              {stat.value}
            </div>
            <div className="text-[10px] text-[#9490b0] mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Featured Worlds */}
      <div className="w-full max-w-2xl px-4 mb-12">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Featured worlds
        </div>
        {featuredWorlds.length === 0 ? (
          <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-6 text-center text-[12px] text-[#6a6780]">
            No featured worlds yet.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {featuredWorlds.map((world) => {
              const theme = categoryColors[world.category] ?? { bg: "#16151f", color: "#9490b0" };
              const emoji = categoryEmoji[world.category] ?? "🎮";
              const owner = world.developers[0]?.user.username ?? "unknown";
              const playingNow = world._count.sessions;

              return (
                <Link
                  key={world.id}
                  href={`/games/${world.id}`}
                  className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden hover:border-[#4a4860] transition-colors"
                >
                  <div
                    className="h-[76px] flex items-center justify-center text-3xl"
                    style={{ background: theme.bg, color: theme.color }}
                  >
                    {world.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={world.thumbnailUrl} alt={world.title} className="w-full h-full object-cover" />
                    ) : (
                      emoji
                    )}
                  </div>
                  <div className="p-2">
                    <div className="text-[12px] font-medium text-[#e8e6f0] mb-1">
                      {world.title}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#9490b0]">
                      <span>by {owner}</span>
                      <span className="bg-[#7c3f0f33] text-[#f97316] text-[10px] px-1.5 py-0.5 rounded">
                        {world.category.charAt(0) + world.category.slice(1).toLowerCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#9490b0] mt-1">
                      🟢 {playingNow} playing
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
