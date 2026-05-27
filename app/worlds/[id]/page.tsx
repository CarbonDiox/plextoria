import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/isAdmin";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ReportGameButton } from "@/components/ReportGameButton";
import { PlayButton } from "@/app/components/PlayButton";
import { GuestPlayButton } from "@/components/GuestPlayButton";
import { PlayersOnline } from "@/components/PlayersOnline";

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

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

export default async function WorldPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const world = await prisma.game.findUnique({
    where: { id },
    include: {
      developers: {
        where: { role: "OWNER" },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              badges: { include: { badge: true } },
            },
          },
        },
      },
      reviews: {
        include: {
          user: {
            select: {
              username: true,
              badges: { include: { badge: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      _count: {
        select: {
          sessions: { where: { endedAt: null } },
          reviews: true,
        },
      },
    },
  });

  if (!world) return notFound();

  const ownerUser = world.developers[0]?.user;
  const isOwner = session?.user?.id === ownerUser?.id;
  const admin = session?.user?.id ? await isAdmin(session.user.id) : false;

  if (world.status !== "LIVE" && !isOwner && !admin) return notFound();

  const onlineSessions = await prisma.gameSession.findMany({
    where: { gameId: id, endedAt: null },
    take: 10,
    orderBy: { joinedAt: "asc" },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          badges: { include: { badge: true } },
        },
      },
    },
  });

  const onlinePlayers = onlineSessions
    .filter((s) => s.user !== null)
    .map((s) => ({
      userId: s.user!.id,
      username: s.user!.username,
      badgeColor: getHighestBadgeColor(s.user!.badges),
    }));

  const theme = categoryColors[world.category] ?? { bg: "#16151f", color: "#9490b0" };
  const emoji = categoryEmoji[world.category] ?? "🌍";
  const owner = ownerUser?.username ?? "unknown";
  const ownerBadgeColor = ownerUser ? getHighestBadgeColor(ownerUser.badges) : null;
  const playingNow = world._count.sessions;

  const canAccessPrivate = isOwner || admin;

  const canPlay =
    world.status === "SUSPENDED"
      ? false
      : world.status === "LIVE"
      ? world.isPrivate
        ? canAccessPrivate
        : !!session?.user?.id
      : isOwner || admin;

  const showGuestPlay = world.status === "LIVE" && !world.isPrivate;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <Link
        href="/worlds"
        className="text-[11px] text-[#9490b0] hover:text-[#e8e6f0] transition-colors mb-4 inline-block"
      >
        &larr; Back to worlds
      </Link>

      {world.status !== "LIVE" && (isOwner || admin) && (
        <div className={`rounded-lg px-3 py-2 text-[11px] mb-4 ${
          world.status === "PENDING_REVIEW"
            ? "bg-[#1a1c0a] border border-[#3b6d1128] text-[#639922]"
            : world.status === "SUSPENDED"
            ? "bg-[#200e0e] border border-[#e24b4a28] text-[#e24b4a]"
            : world.status === "REJECTED"
            ? "bg-[#200e0e] border border-[#e24b4a28] text-[#e24b4a]"
            : "bg-[#16151f] border border-[#2d2b3e] text-[#9490b0]"
        }`}>
          {world.status === "DRAFT" && "This world is private. Only the owner can see and join it."}
          {world.status === "PENDING_REVIEW" && (isOwner ? "This world is under staff review. Only you can see it while you wait." : "This world is pending staff review.")}
          {world.status === "REJECTED" && (isOwner ? "This world was not approved for public listing. Go to your Creator Dashboard to re-submit." : "This world was rejected.")}
          {world.status === "SUSPENDED" && (isOwner ? "This world has been suspended by staff. Contact support if you believe this is a mistake." : "This world is suspended.")}
        </div>
      )}

      {world.isPrivate && world.status === "LIVE" && (
        <div className="bg-[#2d1a0a] border border-[#f9731630] rounded-lg px-3 py-2 text-[11px] text-[#f97316] mb-4">
          {canAccessPrivate
            ? "This world is set to private. Only you can join it."
            : "This world is currently private and not accepting visitors."}
        </div>
      )}

      <div
        className="h-36 rounded-xl flex items-center justify-center text-5xl mb-4"
        style={{ background: theme.bg, color: theme.color }}
      >
        {world.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={world.thumbnailUrl} alt={world.title} className="w-full h-full object-cover rounded-xl" />
        ) : (
          emoji
        )}
      </div>

      <div className="flex items-start gap-3 mb-4">
        <div className="flex-1">
          <h1 className="text-[20px] font-medium text-[#e8e6f0] mb-1">{world.title}</h1>
          <div className="flex items-center gap-2 text-[11px] text-[#9490b0] flex-wrap">
            <span>
              by{" "}
              <Link
                href={`/users/${owner}`}
                className="hover:underline"
                style={{ color: ownerBadgeColor ?? "#f97316" }}
              >
                {owner}
              </Link>
            </span>
            <span className="bg-[#7c3f0f33] text-[#f97316] text-[10px] px-1.5 py-0.5 rounded">
              {world.category.charAt(0) + world.category.slice(1).toLowerCase()}
            </span>
          </div>
          <div className="flex gap-4 mt-2 text-[11px] text-[#9490b0]">
            <span>🟢 {playingNow} playing</span>
            <span>⭐ {world.ratingCount > 0 ? world.ratingAvg.toString() : "No ratings yet"}</span>
            <span>🎮 {world.totalPlays.toLocaleString()} plays</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          {canPlay ? (
            <PlayButton gameId={world.id} />
          ) : (
            <button
              disabled
              className="bg-[#2d2b3e] text-[#6a6780] text-[14px] font-medium px-6 py-2.5 rounded-xl cursor-not-allowed"
            >
              {world.status === "SUSPENDED"
                ? "Suspended"
                : world.isPrivate
                ? "Private"
                : !session
                ? "Sign in to play"
                : "Unavailable"}
            </button>
          )}
          {showGuestPlay && <GuestPlayButton gameId={world.id} />}
          {(isOwner || admin) && (
            <Link
              href={`/worlds/${id}/manage`}
              className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-3 py-1.5 rounded-lg hover:border-[#f97316] hover:text-[#f97316] transition-colors"
            >
              Manage
            </Link>
          )}
        </div>
      </div>

      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          About
        </div>
        <p className="text-[12px] text-[#b0adc8] leading-relaxed">{world.description}</p>
        {world.hasPlexstarShop && (
          <div className="mt-3 bg-[#2d1a0a] border border-[#f9731630] rounded-lg px-3 py-2 text-[11px] text-[#f97316]">
            ✦ This world contains optional in-game Plexstar purchases
          </div>
        )}
      </div>

      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Now playing ({playingNow})
        </div>
        <PlayersOnline players={onlinePlayers} totalCount={playingNow} />
      </div>

      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Reviews ({world._count.reviews})
        </div>
        {world.reviews.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">No reviews yet.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {world.reviews.map((review) => {
              const reviewerBadgeColor = getHighestBadgeColor(review.user.badges);
              return (
                <div key={review.id} className="border-b border-[#2d2b3e] last:border-b-0 pb-3 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Link
                      href={`/users/${review.user.username}`}
                      className="text-[12px] font-medium hover:opacity-80 transition-opacity"
                      style={{ color: reviewerBadgeColor ?? "#e8e6f0" }}
                    >
                      {review.user.username}
                    </Link>
                    <span className="text-[11px] text-[#f97316]">
                      {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                    </span>
                    <span className="text-[10px] text-[#6a6780] ml-auto">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#b0adc8] leading-relaxed">{review.body}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {session?.user?.id && !isOwner && world.status === "LIVE" && (
        <div className="text-center mt-2">
          <ReportGameButton gameId={world.id} />
        </div>
      )}
    </div>
  );
}
