import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function CreatorPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const games = await prisma.game.findMany({
    where: {
      developers: {
        some: { userId: session.user.id },
      },
    },
    orderBy: { createdAt: "desc" },
  });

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
          + Publish game
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-8 text-center">
          <div className="text-[32px] mb-3">🎮</div>
          <div className="text-[14px] font-medium text-[#e8e6f0] mb-2">
            No games yet
          </div>
          <div className="text-[12px] text-[#9490b0] mb-4">
            Publish your first game to start seeing stats here.
          </div>
          <Link
            href="/publish"
            className="bg-[#f97316] text-white text-[11px] font-medium px-4 py-2 rounded-lg inline-block"
          >
            Publish a game
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {games.map((game) => (
            <div
              key={game.id}
              className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-[14px] font-medium text-[#e8e6f0] mb-1">
                    {game.title}
                  </div>
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded font-medium ${
                      game.status === "LIVE"
                        ? "bg-[#2d1a0a] text-[#f97316] border border-[#f9731628]"
                        : game.status === "PENDING_REVIEW"
                        ? "bg-[#1a1c0a] text-[#639922] border border-[#3b6d1128]"
                        : "bg-[#1e1c2a] text-[#9490b0] border border-[#2d2b3e]"
                    }`}
                  >
                    {game.status.replace("_", " ")}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { value: game.totalPlays.toString(), label: "Total plays" },
                  { value: game.ratingCount > 0 ? game.ratingAvg.toString() : "-", label: "Rating" },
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

              {/* Actions */}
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
