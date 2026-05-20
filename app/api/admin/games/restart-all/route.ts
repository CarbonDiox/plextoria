import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = await isAdmin(session.user.id);
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const liveGames = await prisma.game.findMany({
    where: { status: "LIVE" },
    select: {
      id: true,
      title: true,
    },
  });

  if (liveGames.length === 0) {
    return NextResponse.json({ results: [] });
  }

  const orchestratorUrl = process.env.ORCHESTRATOR_URL;
  const orchestratorSecret = process.env.ORCHESTRATOR_SECRET;

  const results: { id: string; title: string; success: boolean; error?: string }[] = [];

  for (const game of liveGames) {
    try {
      await fetch(`${orchestratorUrl}/stop?gameId=${game.id}`, {
        method: "POST",
        headers: { "x-orchestrator-secret": orchestratorSecret! },
      });

      await new Promise((resolve) => setTimeout(resolve, 2000));

      const startRes = await fetch(`${orchestratorUrl}/start?gameId=${game.id}`, {
        method: "POST",
        headers: { "x-orchestrator-secret": orchestratorSecret! },
      });

      if (!startRes.ok) {
        const text = await startRes.text();
        results.push({ id: game.id, title: game.title, success: false, error: text });
      } else {
        results.push({ id: game.id, title: game.title, success: true });
      }
    } catch (err) {
      results.push({
        id: game.id,
        title: game.title,
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({ results });
}