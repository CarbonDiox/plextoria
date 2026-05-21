import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function Navbar() {
  const session = await auth();

  const unreadCount = session?.user?.id
    ? await prisma.notification.count({
        where: { userId: session.user.id, isRead: false },
      })
    : 0;

  const unreadMessageCount = session?.user?.id
    ? await prisma.message.count({
        where: {
          isRead: false,
          senderId: { not: session.user.id },
          conversation: {
            OR: [
              { participantAId: session.user.id },
              { participantBId: session.user.id },
            ],
          },
        },
      })
    : 0;

  // Use skinData length as cache buster -- changes whenever avatar is saved
  const skinVersion = session?.user?.id
    ? (await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { skinData: true },
      }))?.skinData?.length ?? 0
    : 0;

  return (
    <nav className="bg-[#16151f] border-b border-[#2d2b3e] h-[50px] flex items-center px-4 gap-1">
      <Link
        href="/"
        className="text-[#f97316] font-medium text-[15px] tracking-tight mr-2 flex-shrink-0"
      >
        Plextoria
      </Link>

      <Link href="/" className="nav-link">Home</Link>
      <Link href="/worlds" className="nav-link">Worlds</Link>
      <Link href="/shop" className="nav-link">Shop</Link>
      <Link href="/members" className="nav-link">Members</Link>
      <Link href="/users" className="nav-link">Users</Link>

      <div className="flex-1" />

      {session ? (
        <>
          <Link
            href="/wallet"
            className="bg-[#2d1a0a] border border-[#f9731633] text-[#f97316] text-[12px] font-medium px-3 py-1 rounded-md flex items-center gap-1 flex-shrink-0"
          >
            ✦ {session.user?.plexstarBalance ?? 0}
          </Link>

          <Link href="/messages" className="nav-link relative flex items-center justify-center w-8 h-8">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m2 7 10 7 10-7" />
            </svg>
            {unreadMessageCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#e24b4a] text-white text-[8px] font-medium w-4 h-4 rounded-full flex items-center justify-center">
                {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
              </span>
            )}
          </Link>

          <Link href="/notifications" className="nav-link text-[15px] relative">
            🔔
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#e24b4a] text-white text-[8px] font-medium w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          <div className="w-px h-[18px] bg-[#2d2b3e] mx-1" />
          <Link
            href="/publish"
            className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-[5px] rounded-md flex-shrink-0"
          >
            + Create
          </Link>
          <Link
            href="/profile"
            className="w-7 h-7 rounded-full overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] flex items-center justify-center ml-1 flex-shrink-0"
          >
            <img
              src={`/api/skins/${session.user.id}?view=head&v=${skinVersion}`}
              alt="Your avatar"
              className="w-full h-full object-cover"
            />
          </Link>
        </>
      ) : (
        <Link
          href="/api/auth/signin"
          className="bg-[#f97316] text-white text-[11px] font-medium px-3 py-[5px] rounded-md flex-shrink-0"
        >
          Sign in
        </Link>
      )}
    </nav>
  );
}