import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const INTERNAL_SECRET = process.env.INTERNAL_API_SECRET!;
const GAMES_DIR_NAMES: Record<string, string> = {
  "Luanti/minetest_game": "minetest_game",
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ gameId: string }> }
) {
  if (req.headers.get("x-plextoria-secret") !== INTERNAL_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { gameId } = await params;

  const game = await prisma.game.findUnique({
    where: { id: gameId },
    select: { cdbPackage: true },
  });

  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }

  const cdbPackage = game.cdbPackage ?? "Luanti/minetest_game";

  // Look up the installed folder name from approved games
  const approved = await prisma.approvedGame.findUnique({
    where: { cdbPackage },
    select: { cdbPackage: true },
  });

  // Derive folder name: use hardcoded map first, then fall back to the package name portion
  const gameFolderName =
    GAMES_DIR_NAMES[cdbPackage] ??
    (approved ? cdbPackage.split("/")[1] : "minetest_game");

  return NextResponse.json({ cdbPackage, gameFolderName });
}
