import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isAdmin(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { userId, operation, amount } = await req.json();

  if (!userId || !operation || typeof amount !== "number" || amount <= 0) {
    return NextResponse.json({ error: "Missing or invalid fields." }, { status: 400 });
  }

  if (!["ADD", "SET", "REMOVE"].includes(operation)) {
    return NextResponse.json({ error: "Invalid operation." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

  let newBalance: number;

  if (operation === "ADD") {
    newBalance = user.plexstarBalance + amount;
  } else if (operation === "SET") {
    newBalance = amount;
  } else {
    // REMOVE — clamp to 0
    newBalance = Math.max(0, user.plexstarBalance - amount);
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { plexstarBalance: newBalance },
    }),
    prisma.plexstarTransaction.create({
      data: {
        userId,
        amount: operation === "REMOVE" ? -(user.plexstarBalance - newBalance) : operation === "SET" ? newBalance - user.plexstarBalance : amount,
        type: "GAMEPLAY_REWARD",
        note: `Admin ${operation.toLowerCase()} — previous balance: ${user.plexstarBalance}`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, newBalance });
}
