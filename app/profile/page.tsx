import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AvatarSvg, defaultAvatar } from "@/components/Avatar";
import { AvatarHead } from "@/components/AvatarHead";
import Link from "next/link";

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

function getOnlineStatus(lastSeenAt: Date | null): { label: string; color: string } {
  if (!lastSeenAt) return { label: "Offline", color: "#6a6780" };
  const diffMs = Date.now() - new Date(lastSeenAt).getTime();
  const diffMins = diffMs / 1000 / 60;
  if (diffMins < 5) return { label: "Online", color: "#22c55e" };
  if (diffMins < 60) return { label: "Recently active", color: "#f97316" };
  return {
    label: `Last seen ${new Date(lastSeenAt).toLocaleDateString("en-US", { month: "long", day: "numeric" })}`,
    color: "#6a6780",
  };
}

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      _count: {
        select: {
          ownedGames: true,
          friendshipsA: true,
          friendshipsB: true,
          badges: true,
          followers: true,
        },
      },
      badges: {
        include: { badge: true },
      },
      friendshipsA: {
        include: {
          userB: {
            select: {
              id: true,
              username: true,
              lastSeenAt: true,
              avatarData: true,
              badges: { include: { badge: true } },
            },
          },
        },
        take: 8,
      },
      friendshipsB: {
        include: {
          userA: {
            select: {
              id: true,
              username: true,
              lastSeenAt: true,
              avatarData: true,
              badges: { include: { badge: true } },
            },
          },
        },
        take: 8,
      },
      followers: {
        include: {
          follower: {
            select: {
              id: true,
              username: true,
              lastSeenAt: true,
              avatarData: true,
              badges: { include: { badge: true } },
            },
          },
        },
        take: 8,
        orderBy: { createdAt: "desc" },
      },
      ownedGames: {
        include: { game: true },
        orderBy: { addedAt: "desc" },
      },
    },
  });

  if (!user) {
    redirect("/api/auth/signin");
  }

  const sortedBadges = user.badges.sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  const badgeColor = getHighestBadgeColor(user.badges);
  const onlineStatus = getOnlineStatus(user.lastSeenAt);
  const friends = [
    ...user.friendshipsA.map(f => f.userB),
    ...user.friendshipsB.map(f => f.userA),
  ].slice(0, 8);
  const friendCount = user._count.friendshipsA + user._count.friendshipsB;
  const followerCount = user._count.followers;
  const followers = user.followers.map(f => f.follower);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      {/* Profile card */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="flex gap-3 items-start">
          <div className="bg-[#1e1c2a] border border-[#2d2b3e] rounded-xl p-2 flex-shrink-0">
            <AvatarSvg
              data={{ ...defaultAvatar, ...(user.avatarData as object ?? {}) }}
              width={80}
              height={105}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className="text-[16px] font-medium"
                style={{ color: badgeColor ?? "#e8e6f0" }}
              >
                {user.username}
              </span>
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: onlineStatus.color }} />
              <span className="text-[10px]" style={{ color: onlineStatus.color }}>{onlineStatus.label}</span>
            </div>
            <div className="text-[10px] text-[#9490b0] mb-2">
              Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              {user.location ? ` · ${user.location}` : ""}
            </div>
            {user.bio && (
              <div className="text-[12px] text-[#b0adc8] mb-3 leading-relaxed">
                {user.bio}
              </div>
            )}
            <div className="flex gap-2 flex-wrap">
              <Link href="/profile/edit" className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-1.5 rounded-lg">
                Edit profile
              </Link>
              <Link href="/profile/avatar" className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg">
                Edit avatar
              </Link>
              <Link href="/creator" className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg">
                Creator
              </Link>
              <Link href="/wallet" className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[11px] px-3 py-1.5 rounded-lg">
                Wallet
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { value: user._count.ownedGames.toString(), label: "Games" },
          { value: friendCount.toString(), label: "Friends" },
          { value: followerCount.toString(), label: "Followers" },
          { value: user.plexstarBalance.toString(), label: "Plexstars" },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#16151f] border border-[#2d2b3e] rounded-lg p-2 text-center">
            <div className="text-[18px] font-medium text-[#f97316]">{stat.value}</div>
            <div className="text-[10px] text-[#9490b0] mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Badges
        </div>
        {sortedBadges.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">No badges yet — keep playing to earn some.</div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {sortedBadges.map(({ badge }) => (
              <div key={badge.id} className="text-center">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl mx-auto border overflow-hidden"
                  style={
                    badge.iconType === "IMAGE"
                      ? { borderColor: "#2d2b3e" }
                      : { background: badge.color + "22", borderColor: badge.color + "44", color: badge.color }
                  }
                >
                  {badge.iconType === "IMAGE" && badge.iconImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={badge.iconImage} alt={badge.name} className="w-full h-full object-cover" />
                  ) : (
                    badge.icon
                  )}
                </div>
                <div className="text-[11px] font-bold uppercase mt-2 leading-tight tracking-wide" style={{ color: badge.color }}>
                  {badge.name}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Friends */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Friends ({friendCount})
        </div>
        {friends.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">No friends yet.</div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {friends.map((friend) => {
              const friendBadgeColor = getHighestBadgeColor(friend.badges);
              const friendStatus = getOnlineStatus(friend.lastSeenAt);
              return (
                <Link
                  key={friend.id}
                  href={`/users/${friend.username}`}
                  className="flex flex-col items-center text-center hover:opacity-80 transition-opacity"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] mb-1 relative flex items-end justify-center">
                    <AvatarHead
                      data={{ ...defaultAvatar, ...(friend.avatarData as object ?? {}) }}
                      size={44}
                    />
                    <span
                      className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#16151f]"
                      style={{ background: friendStatus.color }}
                    />
                  </div>
                  <div className="text-[10px] font-medium truncate w-full" style={{ color: friendBadgeColor ?? "#e8e6f0" }}>
                    {friend.username}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Followers */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Followers ({followerCount})
        </div>
        {followers.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">No followers yet.</div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {followers.map((follower) => {
              const followerBadgeColor = getHighestBadgeColor(follower.badges);
              const followerStatus = getOnlineStatus(follower.lastSeenAt);
              return (
                <Link
                  key={follower.id}
                  href={`/users/${follower.username}`}
                  className="flex flex-col items-center text-center hover:opacity-80 transition-opacity"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] mb-1 relative flex items-end justify-center">
                    <AvatarHead
                      data={{ ...defaultAvatar, ...(follower.avatarData as object ?? {}) }}
                      size={44}
                    />
                    <span
                      className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#16151f]"
                      style={{ background: followerStatus.color }}
                    />
                  </div>
                  <div className="text-[10px] font-medium truncate w-full" style={{ color: followerBadgeColor ?? "#e8e6f0" }}>
                    {follower.username}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Games */}
      <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-4 mb-3">
        <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-3">
          Created games
        </div>
        {user.ownedGames.length === 0 ? (
          <div className="text-[12px] text-[#6a6780]">
            No games yet.{" "}
            <Link href="/publish" className="text-[#f97316]">Publish your first game</Link>
          </div>
        ) : (
          user.ownedGames.map(({ game }) => (
            <div key={game.id} className="flex items-center gap-3 py-2 border-b border-[#2d2b3e] last:border-b-0 last:pb-0 first:pt-0">
              <div className="flex-1">
                <div className="text-[12px] font-medium text-[#e8e6f0]">{game.title}</div>
                <div className="text-[10px] text-[#9490b0]">
                  {game.status === "LIVE" ? `${game.totalPlays} plays` : game.status.replace("_", " ")}
                </div>
              </div>
              <span className={`text-[9px] px-2 py-0.5 rounded border ${
                game.status === "LIVE"
                  ? "bg-[#2d1a0a] text-[#f97316] border-[#f9731628]"
                  : game.status === "PENDING_REVIEW"
                  ? "bg-[#1a1c0a] text-[#639922] border-[#3b6d1128]"
                  : "bg-[#1e1c2a] text-[#9490b0] border-[#2d2b3e]"
              }`}>
                {game.status === "PENDING_REVIEW" ? "Pending" : game.status.charAt(0) + game.status.slice(1).toLowerCase()}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Sign out */}
      <div className="text-center mt-2">
        <Link
          href="/api/auth/signout"
          className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#9490b0] text-[11px] px-4 py-2 rounded-lg inline-block"
        >
          Sign out
        </Link>
      </div>
    </div>
  );
}