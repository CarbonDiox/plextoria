import NextAuth from "next-auth";
import Discord from "next-auth/providers/discord";
import { prisma } from "@/lib/prisma";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Discord],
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
          await prisma.user.create({
            data: {
              username: user.name ?? "user",
              email: user.email ?? "",
              discordId: account.providerAccountId,
              plexstarBalance: 0,
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, account }) {
      if (account?.provider === "discord") {
        const dbUser = await prisma.user.findUnique({
          where: { discordId: account.providerAccountId },
        });
        if (dbUser) {
          token.userId = dbUser.id;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.userId) {
        session.user.id = token.userId as string;
      }
      return session;
    },
  },
});
