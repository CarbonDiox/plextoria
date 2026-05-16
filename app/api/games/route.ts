import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GameCategory } from "@/app/generated/prisma";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { title, description, category, hasPlexstarShop } = await req.json();

  if (!title || !description || !category) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!Object.values(GameCategory).includes(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }

const game = await prisma.game.create({
  data: {
    title,
    description,
    category: category as GameCategory,
    hasPlexstarShop: hasPlexstarShop ?? false,
    status: "PENDING_REVIEW",
    ownerId: session.user.id,
    developers: {
      create: {
        userId: session.user.id,
        role: "OWNER",
      },
    },
  },
});

  return NextResponse.json({ ok: true, gameId: game.id });
}
