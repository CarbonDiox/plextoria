import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  await prisma.notification.deleteMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ ok: true });
}
