import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";
import { verifyImpersonationToken } from "@/lib/impersonation";

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: {
    signIn: "/auth/signin",
  },
  providers: [
    Discord,
    Credentials({
      id: "impersonate",
      name: "Impersonate",
      credentials: {
        token: { label: "Token", type: "text" },
      },
      async authorize(credentials) {
        const token = credentials?.token;
        if (typeof token !== "string") return null;

        const claim = verifyImpersonationToken(token);
        if (!claim) return null;

        // The admin id baked into the token must still be a current admin.
        const adminIds = (process.env.ADMIN_USER_IDS ?? "")
          .split(",")
          .map((id) => id.trim());
        let adminOk = adminIds.includes(claim.adminId);
        if (!adminOk) {
          const badge = await prisma.userBadge.findFirst({
            where: { userId: claim.adminId, badge: { slug: "administrator" } },
          });
          adminOk = !!badge;
        }
        if (!adminOk) return null;

        const target = await prisma.user.findUnique({
          where: { id: claim.targetUserId },
        });
        if (!target) return null;

        // Returned id seeds token.userId; adminId is carried for the banner/audit.
        return { id: target.id, impersonatedBy: claim.adminId };
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "discord") {
        const existingUser = await prisma.user.findUnique({
          where: { discordId: account.providerAccountId },
        });

        if (!existingUser) {
          const rawName = user.name ?? "user";
          const sanitized = rawName.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 32);
          const username = sanitized.length >= 3 ? sanitized : "user_" + Date.now();

          const newUser = await prisma.user.create({
            data: {
              username,
              email: user.email ?? "",
              discordId: account.providerAccountId,
              plexstarBalance: 0,
              minetestPassword: randomBytes(12).toString("hex"),
            },
          });

          // Auto-follow Nuano on registration
          const nuano = await prisma.user.findUnique({ where: { username: "Nuano" } });
          if (nuano) {
            await prisma.follow.createMany({
              data: [{ followerId: newUser.id, followingId: nuano.id }],
              skipDuplicates: true,
            });
          }
        }
      }
      return true;
    },
    async jwt({ token, account, user }) {
      // Seed impersonation marker when the impersonate provider signs in.
      if (account?.provider === "impersonate" && user) {
        token.userId = (user as { id: string }).id;
        token.impersonatedBy = (user as { impersonatedBy?: string }).impersonatedBy ?? null;
      }

      if (account?.provider === "discord") {
        const dbUser = await prisma.user.findUnique({
          where: { discordId: account.providerAccountId },
        });
        if (dbUser) {
          token.userId = dbUser.id;
          token.username = dbUser.username;
          token.plexstarBalance = dbUser.plexstarBalance;
          token.minetestPassword = dbUser.minetestPassword;
          token.needsSetup = /[^a-zA-Z0-9_]/.test(dbUser.username) || dbUser.username.startsWith("user_");
          token.isBanned = dbUser.isBanned;
          token.banReason = dbUser.banReason;
          token.bannedUntil = dbUser.bannedUntil?.toISOString() ?? null;
          token.bannedAt = dbUser.bannedAt?.toISOString() ?? null;
        }
      } else if (token.userId) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.userId as string },
        });
        if (dbUser) {
          // Auto-lift expired temporary bans
          if (dbUser.isBanned && dbUser.bannedUntil && new Date(dbUser.bannedUntil) < new Date()) {
            await prisma.user.update({
              where: { id: dbUser.id },
              data: {
                isBanned: false,
                banReason: null,
                bannedUntil: null,
                bannedAt: null,
                bannedById: null,
              },
            });
            token.isBanned = false;
            token.banReason = null;
            token.bannedUntil = null;
            token.bannedAt = null;
          } else {
            token.isBanned = dbUser.isBanned;
            token.banReason = dbUser.banReason;
            token.bannedUntil = dbUser.bannedUntil?.toISOString() ?? null;
            token.bannedAt = dbUser.bannedAt?.toISOString() ?? null;
          }

          token.username = dbUser.username;
          token.plexstarBalance = dbUser.plexstarBalance;
          token.minetestPassword = dbUser.minetestPassword;
          token.needsSetup = /[^a-zA-Z0-9_]/.test(dbUser.username) || dbUser.username.startsWith("user_");
          await prisma.user.update({
            where: { id: dbUser.id },
            data: { lastSeenAt: new Date() },
          });
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.userId) {
        session.user.id = token.userId as string;
      }
      if (token.username) {
        session.user.username = token.username as string;
      }
      if (token.needsSetup) {
        session.user.needsSetup = true;
      }
      if (token.plexstarBalance !== undefined) {
        session.user.plexstarBalance = token.plexstarBalance as number;
      }
      if (token.minetestPassword !== undefined && token.minetestPassword !== null) {
        session.user.minetestPassword = token.minetestPassword as string;
      }
      session.user.isBanned = (token.isBanned as boolean) ?? false;
      session.user.banReason = (token.banReason as string) ?? null;
      session.user.bannedUntil = (token.bannedUntil as string) ?? null;
      session.user.bannedAt = (token.bannedAt as string) ?? null;
      session.user.impersonatedBy = (token.impersonatedBy as string) ?? null;
      return session;
    },
  },
});
