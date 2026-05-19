import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { NotificationItem } from "@/components/NotificationItem";
import { ClearNotificationsButton } from "@/components/ClearNotificationsButton";

export default async function NotificationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Grab sender info for friend request notifications
  const enriched = await Promise.all(
    notifications.map(async (n) => {
      if (n.type === "FRIEND_REQUEST") {
        const payload = n.payload as { requestId: string; fromUserId: string };
        const sender = await prisma.user.findUnique({
          where: { id: payload.fromUserId },
          select: { id: true, username: true, avatarData: true },
        });
        const request = await prisma.friendRequest.findUnique({
          where: { id: payload.requestId },
          select: { status: true },
        });
        return { ...n, sender, requestStatus: request?.status ?? "PENDING" };
      }
      return { ...n, sender: null, requestStatus: null };
    })
  );

  // Mark all as read
  await prisma.notification.updateMany({
    where: { userId: session.user.id, isRead: false },
    data: { isRead: true },
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[16px] font-medium text-[#e8e6f0]">
          Notifications
        </h1>
        {enriched.length > 0 && <ClearNotificationsButton />}
      </div>

      {enriched.length === 0 ? (
        <div className="bg-[#16151f] border border-[#2d2b3e] rounded-xl p-12 text-center">
          <div className="text-[32px] mb-3">🔔</div>
          <div className="text-[14px] font-medium text-[#e8e6f0] mb-2">
            No notifications yet
          </div>
          <div className="text-[12px] text-[#9490b0]">
            Friend requests and other activity will show up here.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {enriched.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </div>
      )}
    </div>
  );
}