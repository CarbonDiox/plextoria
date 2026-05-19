import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { UserList } from "@/components/UserList";

function getHighestBadgeColor(badges: { badge: { sortOrder: number; color: string } }[]): string | null {
  if (badges.length === 0) return null;
  const sorted = [...badges].sort((a, b) => a.badge.sortOrder - b.badge.sortOrder);
  return sorted[0].badge.color;
}

const STAFF_SLUGS = ["administrator", "super-moderator", "moderator"];

export default async function UsersPage() {
  const session = await auth();

  const staff = await prisma.user.findMany({
    where: {
      badges: {
        some: {
          badge: { slug: { in: STAFF_SLUGS } },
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
          badge: { slug: { in: STAFF_SLUGS } },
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

  let friendIds: string[] = [];
  let pendingIds: string[] = [];

  if (session?.user?.id) {
    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { userAId: session.user.id },
          { userBId: session.user.id },
        ],
      },
    });
    friendIds = friendships.map(f =>
      f.userAId === session.user.id ? f.userBId : f.userAId
    );

    const pendingRequests = await prisma.friendRequest.findMany({
      where: {
        senderId: session.user.id,
        status: "PENDING",
      },
      select: { receiverId: true },
    });
    pendingIds = pendingRequests.map(r => r.receiverId);
  }

  const allUsers = [
    ...staff.map(u => ({
      id: u.id,
      username: u.username,
      createdAt: u.createdAt,
      lastSeenAt: u.lastSeenAt,
      isStaff: true,
      badgeColor: getHighestBadgeColor(u.badges),
      avatarData: u.avatarData as object | null,
    })),
    ...community.map(u => ({
      id: u.id,
      username: u.username,
      createdAt: u.createdAt,
      lastSeenAt: u.lastSeenAt,
      isStaff: false,
      badgeColor: getHighestBadgeColor(u.badges),
      avatarData: u.avatarData as object | null,
    })),
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <UserList
        users={allUsers}
        totalUsers={totalUsers}
        currentUserId={session?.user?.id ?? null}
        friendIds={friendIds}
        pendingIds={pendingIds}
      />
    </div>
  );
}