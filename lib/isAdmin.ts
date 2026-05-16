import { prisma } from "@/lib/prisma";

export async function isAdmin(userId: string): Promise<boolean> {
  // Check hardcoded admin IDs from env
  const adminIds = (process.env.ADMIN_USER_IDS ?? "").split(",").map((id) => id.trim());
  if (adminIds.includes(userId)) return true;

  // Check administrator badge
  const badge = await prisma.userBadge.findFirst({
    where: {
      userId,
      badge: { slug: "administrator" },
    },
  });

  return !!badge;
}
