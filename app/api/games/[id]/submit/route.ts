import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const game = await prisma.game.findUnique({
    where: { id },
    include: {
      developers: {
        where: { role: "OWNER" },
      },
    },
  });

  if (!game) {
    return NextResponse.json({ error: "World not found." }, { status: 404 });
  }

  if (game.developers[0]?.userId !== session.user.id) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  if (game.status !== "DRAFT" && game.status !== "REJECTED") {
    return NextResponse.json(
      { error: "Only draft or rejected worlds can be submitted for review." },
      { status: 400 }
    );
  }

  await prisma.game.update({
    where: { id },
    data: {
      status: "PENDING_REVIEW",
      submittedAt: new Date(),
    },
  });

  return NextResponse.json({ ok: true });
}