import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { username, email } = await req.json();

  if (typeof username !== "string" || username.length < 3 || username.length > 32) {
    return NextResponse.json({ error: "Username must be 3-32 characters." }, { status: 400 });
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return NextResponse.json({ error: "Username may only contain letters, numbers, and underscores." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json({ error: "Username is already taken." }, { status: 409 });
  }

  // Synthetic unique email when none provided; email is unique + non-null in schema.
  let finalEmail: string;
  if (typeof email === "string" && email.trim().length > 0) {
    finalEmail = email.trim();
    const emailTaken = await prisma.user.findUnique({ where: { email: finalEmail } });
    if (emailTaken) {
      return NextResponse.json({ error: "Email is already taken." }, { status: 409 });
    }
  } else {
    finalEmail = `test+${randomBytes(8).toString("hex")}@plextoria.local`;
  }

  const newUser = await prisma.user.create({
    data: {
      username,
      email: finalEmail,
      // discordId left null -- this is what marks it as a non-Discord test account
      plexstarBalance: 0,
      minetestPassword: randomBytes(12).toString("hex"),
    },
  });

  // Same registration side effect as the Discord signIn flow.
  const nuano = await prisma.user.findUnique({ where: { username: "Nuano" } });
  if (nuano && nuano.id !== newUser.id) {
    await prisma.follow.createMany({
      data: [{ followerId: newUser.id, followingId: nuano.id }],
      skipDuplicates: true,
    });
  }

  return NextResponse.json({ ok: true, user: { id: newUser.id, username: newUser.username } });
}
