import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import Link from "next/link";

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

export default async function UsersPage() {
  const session = await auth();

  const staff = await prisma.user.findMany({
    where: {
      badges: {
        some: {
          badge: {
            slug: { in: ["administrator", "moderator"] },
          },
        },
      },
    },
    include: {
      badges: { include: { badge: true } },
    },
  });

  const community = await prisma.user.findMany({
    where: {
      badges: {
        none: {
          badge: {
            slug: { in: ["administrator", "moderator"] },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      badges: { include: { badge: true } },
    },
  });

  const totalUsers = await prisma.user.count();

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <input
        type="text"
        placeholder={`Search ${totalUsers.toLocaleString()} users...`}
        className="w-full bg-[#16151f] border border-[#2d2b3e] rounded-lg px-3 py-2 text-[12px] text-[#e8e6f0] outline-none mb-3 focus:border-[#f9731688]"
      />

      <div className="flex flex-wrap gap-2 mb-4">
        {["All users", "Online", "Friends", "Staff"].map((f, i) => (
          <button
            key={f}
            className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer ${
              i === 0
                ? "bg-[#7c3f0f33] border-[#f9731655] text-[#f97316]"
                : "bg-[#16151f] border-[#2d2b3e] text-[#9490b0]"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {staff.length > 0 && (
        <>
          <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2">
            Plextoria Staff
          </div>
          {staff.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              isStaff
              isMe={session?.user?.id === user.id}
              badgeColor={getHighestBadgeColor(user.badges)}
            />
          ))}
        </>
      )}

      <div className="text-[10px] font-medium text-[#6a6780] uppercase tracking-widest mb-2 mt-4">
        Community
      </div>
      {community.length === 0 ? (
        <div className="text-[12px] text-[#6a6780] text-center py-8">
          No users yet.
        </div>
      ) : (
        community.map((user) => (
          <UserCard
            key={user.id}
            user={user}
            isStaff={false}
            isMe={session?.user?.id === user.id}
            badgeColor={getHighestBadgeColor(user.badges)}
          />
        ))
      )}

      <div className="text-center text-[11px] text-[#9490b0] mt-4">
        Showing {staff.length + community.length} of {totalUsers.toLocaleString()} ·{" "}
        <span className="text-[#f97316] cursor-pointer">Load more</span>
      </div>
    </div>
  );
}

function UserCard({
  user,
  isStaff,
  isMe,
  badgeColor,
}: {
  user: { id: string; username: string; createdAt: Date };
  isStaff: boolean;
  isMe: boolean;
  badgeColor: string | null;
}) {
  const initials = user.username.slice(0, 2).toUpperCase();
  const colors = ["#f97316", "#378add", "#1d9e75", "#534ab7", "#e24b4a", "#ba7517"];
  const color = colors[user.username.charCodeAt(0) % colors.length];

  return (
    <div
      className="bg-[#16151f] rounded-xl p-3 flex items-center gap-3 mb-2 cursor-pointer hover:border-[#4a4860] transition-colors border"
      style={{ borderColor: isStaff ? "#e24b4a33" : "#2d2b3e" }}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-[14px] font-medium text-white flex-shrink-0"
        style={{ background: color }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <Link
            href={`/users/${user.username}`}
            className="text-[13px] font-medium hover:opacity-80 transition-opacity"
            style={{ color: badgeColor ?? "#e8e6f0" }}
          >
            {user.username}
          </Link>
          {isMe && (
            <span className="text-[9px] text-[#9490b0]">(you)</span>
          )}
          {isStaff && (
            <span className="text-[9px] px-1.5 py-0.5 rounded border bg-[#2d0a0a] text-[#e24b4a] border-[#e24b4a33]">
              Staff
            </span>
          )}
        </div>
        <div className="text-[10px] text-[#9490b0]">
          Joined {new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>
      </div>
      {!isMe && (
        <button className="bg-[#1e1c2a] border border-[#2d2b3e] text-[#e8e6f0] text-[10px] px-3 py-1 rounded-md flex-shrink-0">
          {isStaff ? "Message" : "Add friend"}
        </button>
      )}
    </div>
  );
}