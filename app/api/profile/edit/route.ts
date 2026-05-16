import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { bio, location } = await req.json();

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      bio: bio?.trim() || null,
      location: location?.trim() || null,
    },
  });

  return NextResponse.json({ ok: true });
}
