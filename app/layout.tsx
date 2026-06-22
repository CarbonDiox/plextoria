import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { BanOverlay } from "@/components/BanOverlay";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { ImpersonationBanner } from "@/components/ImpersonationBanner";
import { CookieNotice } from "@/components/CookieNotice";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Plextoria",
  description: "Create. Play. Explore.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  const banned = session?.user?.isBanned === true;

  const announcement = await prisma.siteAnnouncement.findFirst({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0d0d12] text-[#e8e6f0]">
        {announcement && (
          <AnnouncementBanner
            message={announcement.message}
            type={announcement.type as "info" | "warning" | "maintenance"}
          />
        )}
        {session?.user?.impersonatedBy && (
          <ImpersonationBanner username={session.user.username ?? "user"} />
        )}
        <Navbar />
        <main className="flex flex-col flex-1">{children}</main>

        <footer className="border-t border-[#2d2b3e] mt-auto py-6 px-4">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-4">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link href="/legal/about" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">About Us</Link>
              <Link href="/legal/terms" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Terms of Service</Link>
              <Link href="/legal/privacy" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Privacy Policy</Link>
              <Link href="/legal/guidelines" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Community Guidelines</Link>
              <Link href="/support" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Support</Link>
              <Link href="/blog" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Blog</Link>
              <Link href="/docs" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Documentation</Link>
              <a href="https://discord.gg/873DdKfc9p" target="_blank" rel="noopener noreferrer" className="text-[12px] text-[#6a6780] hover:text-[#9490b0] transition-colors">Discord</a>
            </div>
            <div className="text-[11px] text-[#6a6780]">
              &copy; {new Date().getFullYear()} Plextoria. All rights reserved.
            </div>
          </div>
        </footer>

        <CookieNotice />

        {banned && (
          <BanOverlay
            banReason={session.user.banReason}
            bannedAt={session.user.bannedAt ? String(session.user.bannedAt) : null}
            bannedUntil={session.user.bannedUntil ? String(session.user.bannedUntil) : null}
          />
        )}
      </body>
    </html>
  );
}
