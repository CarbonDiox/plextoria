import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  const [userCount, gameCount, activeSessions] = await Promise.all([
  prisma.user.count(),
  prisma.game.count({ where: { status: "LIVE" } }),
  prisma.gameSession.count({ where: { endedAt: null } }),
]);

  if (session?.user?.needsSetup) {
  redirect("/setup");
}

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
          voxel games — no downloads required.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/games"
            className="bg-[#f97316] text-white text-[13px] font-medium px-5 py-2 rounded-lg"
          >
            Browse games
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
      <div className="grid grid-cols-3 gap-3 w-full max-w-2xl px-4 mb-12">
{[
  { value: userCount.toLocaleString(), label: "Registered users" },
  { value: gameCount.toLocaleString(), label: "Community games" },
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

      {/* Featured Games */}
      <div className="w-full max-w-2xl px-4 mb-12">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Featured games
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: "Sky Battles", creator: "AceFlyer", tag: "Action", players: "1,240", bg: "#0e1d34", color: "#378add", emoji: "⚔️" },
            { name: "Zombie Siege", creator: "DarkCraft", tag: "Survival", players: "892", bg: "#200e0e", color: "#e24b4a", emoji: "💀" },
            { name: "Fantasy Realms", creator: "LoremDev", tag: "RPG", players: "640", bg: "#110e22", color: "#7f77dd", emoji: "🌙" },
          ].map((game) => (
            <div
              key={game.name}
              className="bg-[#16151f] border border-[#2d2b3e] rounded-xl overflow-hidden cursor-pointer hover:border-[#4a4860] transition-colors"
            >
              <div
                className="h-[76px] flex items-center justify-center text-3xl"
                style={{ background: game.bg, color: game.color }}
              >
                {game.emoji}
              </div>
              <div className="p-2">
                <div className="text-[12px] font-medium text-[#e8e6f0] mb-1">
                  {game.name}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#9490b0]">
                  <span>by {game.creator}</span>
                  <span className="bg-[#7c3f0f33] text-[#f97316] text-[10px] px-1.5 py-0.5 rounded">
                    {game.tag}
                  </span>
                </div>
                <div className="text-[11px] text-[#9490b0] mt-1">
                  🟢 {game.players} playing
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}