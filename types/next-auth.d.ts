import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username?: string;
      needsSetup?: boolean;
      plexstarBalance?: number;
      minetestPassword?: string;
      isBanned?: boolean;
      banReason?: string | null;
      bannedUntil?: string | null;
      bannedAt?: string | null;
      impersonatedBy?: string | null;
    } & DefaultSession["user"];
  }
}
