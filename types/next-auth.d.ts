import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      needsSetup?: boolean;
      plexstarBalance?: number;
    } & DefaultSession["user"];
  }
}