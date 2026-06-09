import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const games = await prisma.approvedGame.findMany({
    where: { isEnabled: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      cdbPackage: true,
      cdbAuthor: true,
      displayName: true,
      description: true,
      thumbnailUrl: true,
    },
  });
  return NextResponse.json(games);
}
