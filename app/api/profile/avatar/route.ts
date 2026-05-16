import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { avatarData: true },
  });

  return NextResponse.json({ avatarData: user?.avatarData ?? null });
}

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { avatarData } = await req.json();

  await prisma.user.update({
    where: { id: session.user.id },
    data: { avatarData },
  });

  return NextResponse.json({ ok: true });
}
