import { prisma } from "@/lib/prisma";

export async function isSuperModerator(userId: string): Promise<boolean> {
  const badge = await prisma.userBadge.findFirst({
    where: {
      userId,
      badge: { slug: { in: ["super-moderator", "administrator"] } },
    },
  });

  return !!badge;
}
