import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { BanOverlay } from "@/components/BanOverlay";
import { auth } from "@/auth";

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

  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0d0d12] text-[#e8e6f0]">
        <Navbar />
        <main className="flex flex-col flex-1">{children}</main>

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