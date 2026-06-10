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

  const { title, description, category, hasPlexstarShop, cdbPackage } = await req.json();

  if (!title || !description || !category) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!Object.values(GameCategory).includes(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }

  // Validate cdbPackage against approved list if provided
  if (cdbPackage) {
    const approved = await prisma.approvedGame.findUnique({
      where: { cdbPackage, isEnabled: true },
    });
    if (!approved) {
      return NextResponse.json(
        { error: "Selected game engine is not on the approved list." },
        { status: 400 }
      );
    }
  }

  const game = await prisma.game.create({
    data: {
      title,
      description,
      category: category as GameCategory,
      hasPlexstarShop: hasPlexstarShop ?? false,
      cdbPackage: cdbPackage ?? null,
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
    await fetch(`${ORCHESTRATOR_URL}/start?gameId=${game.id}&cdbPackage=${encodeURIComponent(game.cdbPackage ?? "Luanti/minetest_game")}`, {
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
  }

  return NextResponse.json({ ok: true, gameId: game.id });
}
