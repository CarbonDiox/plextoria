import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "https://game.plextoria.com",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(req: Request) {
  const { token, username } = await req.json();

  if (!token || typeof token !== "string" || !username || typeof username !== "string") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400, headers: CORS_HEADERS });
  }

  // Guest token flow
  if (username.startsWith("Guest_")) {
    const guestToken = await prisma.guestPlayToken.findUnique({
      where: { token },
    });

    if (!guestToken) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401, headers: CORS_HEADERS });
    }

    if (guestToken.usedAt) {
      return NextResponse.json({ error: "Token already used" }, { status: 401, headers: CORS_HEADERS });
    }

    if (new Date() > guestToken.expiresAt) {
      return NextResponse.json({ error: "Token expired" }, { status: 401, headers: CORS_HEADERS });
    }

    if (guestToken.guestUsername.toLowerCase() !== username.toLowerCase()) {
      return NextResponse.json({ error: "Token mismatch" }, { status: 401, headers: CORS_HEADERS });
    }

    await prisma.guestPlayToken.update({
      where: { token },
      data: { usedAt: new Date() },
    });

    return NextResponse.json(
      { password: process.env.GUEST_MINETEST_PASSWORD },
      { headers: CORS_HEADERS }
    );
  }

  // Registered user token flow
  const playToken = await prisma.playToken.findUnique({
    where: { token },
    include: {
      user: {
        select: { username: true, minetestPassword: true },
      },
    },
  });

  if (!playToken) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401, headers: CORS_HEADERS });
  }

  if (playToken.usedAt) {
    return NextResponse.json({ error: "Token already used" }, { status: 401, headers: CORS_HEADERS });
  }

  if (new Date() > playToken.expiresAt) {
    return NextResponse.json({ error: "Token expired" }, { status: 401, headers: CORS_HEADERS });
  }

  if (playToken.user.username.toLowerCase() !== username.toLowerCase()) {
    return NextResponse.json({ error: "Token mismatch" }, { status: 401, headers: CORS_HEADERS });
  }

  await prisma.playToken.update({
    where: { token },
    data: { usedAt: new Date() },
  });

  return NextResponse.json(
    { password: playToken.user.minetestPassword },
    { headers: CORS_HEADERS }
  );
}