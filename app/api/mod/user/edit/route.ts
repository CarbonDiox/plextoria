import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModerator } from "@/lib/isModerator";
import { isSuperModerator } from "@/lib/isSuperModerator";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  if (!(await isModerator(session.user.id))) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { userId, username, bio, location } = await req.json();

  if (!userId) {
    return NextResponse.json({ error: "Missing user ID." }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });

  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const superMod = await isSuperModerator(session.user.id);
  const data: Record<string, string> = {};

  if (username !== undefined) {
    if (!superMod) {
      return NextResponse.json({ error: "Not authorized to change usernames." }, { status: 403 });
    }
    if (!username.trim() || !/^[a-zA-Z0-9_]{3,32}$/.test(username.trim())) {
      return NextResponse.json({ error: "Username must be 3-32 characters and contain only letters, numbers, and underscores." }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { username: username.trim() } });
    if (existing && existing.id !== userId) {
      return NextResponse.json({ error: "Username is already taken." }, { status: 400 });
    }
    data.username = username.trim();
  }

  if (bio !== undefined) {
    data.bio = bio.trim();
  }

  if (location !== undefined) {
    data.location = location.trim();
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No changes provided." }, { status: 400 });
  }

  await prisma.user.update({ where: { id: userId }, data });

  return NextResponse.json({ ok: true });
}
