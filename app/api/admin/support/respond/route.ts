import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/isAdmin";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const admin = await isAdmin(session.user.id);
  if (!admin) {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { ticketId, response } = await req.json();

  if (!ticketId) {
    return NextResponse.json({ error: "Missing ticket ID." }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  if (ticket.status === "CLOSED") {
    return NextResponse.json({ error: "Ticket is already closed." }, { status: 400 });
  }

  await prisma.supportTicket.update({
    where: { id: ticketId },
    data: {
      status: "CLOSED",
      adminResponse: response?.trim() || null,
      respondedById: session.user.id,
      respondedAt: new Date(),
    },
  });

  if (response?.trim()) {
    await prisma.notification.create({
      data: {
        userId: ticket.userId,
        type: "SUPPORT_REPLY",
        payload: {
          subject: ticket.subject,
          response: response.trim(),
        },
      },
    });
  }

  return NextResponse.json({ ok: true });
}
