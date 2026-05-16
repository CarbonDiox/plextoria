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

  return (
    <nav className="bg-[#16151f] border-b border-[#2d2b3e] h-[50px] flex items-center px-4 gap-1">
      <Link
        href="/"
        className="text-[#f97316] font-medium text-[15px] tracking-tight mr-2 flex-shrink-0"
      >
        Plextoria
      </Link>

      <Link href="/" className="nav-link">Home</Link>
      <Link href="/games" className="nav-link">Games</Link>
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
            + Publish
          </Link>
          <Link
            href="/profile"
            className="w-7 h-7 rounded-full bg-[#f97316] flex items-center justify-center text-[10px] font-medium text-white ml-1 flex-shrink-0"
          >
            {session.user?.name?.slice(0, 2).toUpperCase() ?? "??"}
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
