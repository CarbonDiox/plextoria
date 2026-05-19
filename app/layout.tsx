import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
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
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-sm px-4">
            <div className="bg-[#16151f] border border-[#e24b4a44] rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
              <div className="text-4xl mb-4">🚫</div>
              <h1 className="text-[18px] font-semibold text-[#e24b4a] mb-2">
                You have been banned
              </h1>
              <p className="text-[12px] text-[#9490b0] mb-6 leading-relaxed">
                Your account has been suspended from Plextoria.
              </p>

              <div className="bg-[#0d0d12] border border-[#2d2b3e] rounded-xl p-4 text-left flex flex-col gap-3 mb-6">
                {session.user.banReason && (
                  <div>
                    <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Reason</div>
                    <div className="text-[13px] text-[#e8e6f0]">{session.user.banReason}</div>
                  </div>
                )}
                {session.user.bannedAt && (
                  <div>
                    <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Banned on</div>
                    <div className="text-[13px] text-[#e8e6f0]">
                      {new Date(session.user.bannedAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-[10px] text-[#6a6780] uppercase tracking-widest mb-1">Duration</div>
                  <div className="text-[13px] text-[#e8e6f0]">
                    {session.user.bannedUntil
                      ? `Until ${new Date(session.user.bannedUntil).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}`
                      : "Permanent"}
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-[#6a6780]">
                If you believe this is a mistake, please contact support.
              </p>
            </div>
          </div>
        )}
      </body>
    </html>
  );
}