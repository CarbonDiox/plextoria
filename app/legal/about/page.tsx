import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About Us - Plextoria",
};

export default async function AboutPage() {
  const admins = await prisma.user.findMany({
    where: {
      badges: {
        some: {
          badge: { slug: "administrator" },
        },
      },
    },
    select: {
      id: true,
      username: true,
      badges: {
        include: {
          badge: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 w-full">
      <h1 className="text-[22px] font-semibold text-[#e8e6f0] mb-1">About Us</h1>
      <p className="text-[12px] text-[#6a6780] mb-8">Last updated: May 20, 2026</p>

      <div className="flex flex-col gap-6 text-[13px] text-[#9490b0] leading-relaxed">
        <p>Plextoria is a browser-based multiplayer gaming platform where players can create, share, and play worlds together - no downloads required.</p>

        <p>We built Plextoria because we believe the early days of online gaming had something special: small communities, creative freedom, and worlds made by real people for real people. Plextoria is our attempt to bring that back.</p>

        <p>Worlds on Plextoria are built on a voxel game engine and run entirely in your browser. Anyone can publish a world. Anyone can play.</p>

        <p>We're a small, independent team and we're just getting started. If you want to get involved,{" "}
          
            href="https://discord.gg/873DdKfc9p"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#f97316] hover:underline"
          >
            join our Discord
          </a>
          , play some worlds, and share what you build.
        </p>

        {admins.length > 0 && (
          <div>
            <h2 className="text-[15px] font-medium text-[#e8e6f0] mb-4">Our Team</h2>
            <div className="flex flex-wrap gap-4">
              {admins.map((admin) => (
                <Link
                  key={admin.id}
                  href={`/users/${admin.username}`}
                  className="flex items-center gap-3 bg-[#16151f] border border-[#2d2b3e] rounded-xl px-4 py-3 hover:border-[#f9731655] transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#1e1c2a] border border-[#2d2b3e] flex-shrink-0">
                    <Image
                      src={`/api/skins/${admin.id}?view=head`}
                      alt={admin.username}
                      width={32}
                      height={32}
                      className="w-full h-full"
                      unoptimized
                    />
                  </div>
                  <span className="text-[13px] font-medium text-[#e8e6f0]">{admin.username}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
