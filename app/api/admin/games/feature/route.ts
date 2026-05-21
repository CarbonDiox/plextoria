import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = await isAdmin(session.user.id);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { gameId, featured } = await req.json();

  if (!gameId || typeof gameId !== "string" || typeof featured !== "boolean") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Enforce max 3 featured games
  if (featured) {
    const featuredCount = await prisma.game.count({ where: { isFeatured: true } });
    if (featuredCount >= 3) {
      return NextResponse.json({ error: "Maximum 3 featured worlds allowed. Unfeature one first." }, { status: 400 });
    }
  }

  await prisma.game.update({
    where: { id: gameId },
    data: { isFeatured: featured },
  });

  return NextResponse.json({ ok: true });
}
