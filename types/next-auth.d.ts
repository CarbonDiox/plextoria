import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username?: string;
      needsSetup?: boolean;
      plexstarBalance?: number;
      minetestPassword?: string;
    } & DefaultSession["user"];
  }
}