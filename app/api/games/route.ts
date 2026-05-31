import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { GameCategory } from "@/app/generated/prisma";

const ORCHESTRATOR_URL = process.env.ORCHESTRATOR_URL!;
const ORCHESTRATOR_SECRET = process.env.ORCHESTRATOR_SECRET!;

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
      status: "DRAFT",
      ownerId: session.user.id,
      developers: {
        create: {
          userId: session.user.id,
          role: "OWNER",
        },
      },
    },
  });

  try {
    await fetch(`${ORCHESTRATOR_URL}/start?gameId=${game.id}`, {
      method: "POST",
      headers: { "x-orchestrator-secret": ORCHESTRATOR_SECRET },
    });

    await fetch(`${ORCHESTRATOR_URL}/world/config/set?gameId=${game.id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-orchestrator-secret": ORCHESTRATOR_SECRET,
      },
      body: JSON.stringify({ worldCreator: session.user.username }),
    });
  } catch (err) {
    console.error("Orchestrator error:", err);
    // Don't fail the world creation if orchestrator is unreachable
  }

  return NextResponse.json({ ok: true, gameId: game.id });
}
