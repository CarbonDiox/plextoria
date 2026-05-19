import { prisma } from "@/lib/prisma";

export async function isModerator(userId: string): Promise<boolean> {
  const badge = await prisma.userBadge.findFirst({
    where: {
      userId,
      badge: { slug: { in: ["moderator", "super-moderator", "administrator"] } },
    },
  });

  return !!badge;
}
