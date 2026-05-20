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

  const { ticketId, body } = await req.json();

  if (!ticketId || !body?.trim()) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  const ticket = await prisma.supportTicket.findUnique({
    where: { id: ticketId },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  if (ticket.status === "CLOSED") {
    return NextResponse.json({ error: "Ticket is closed." }, { status: 400 });
  }

  await prisma.supportMessage.create({
    data: {
      ticketId,
      senderId: session.user.id,
      body: body.trim(),
      senderIsStaff: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: ticket.userId,
      type: "SUPPORT_REPLY",
      payload: {
        ticketId: ticket.id,
        subject: ticket.subject,
        body: body.trim(),
      },
    },
  });

  return NextResponse.json({ ok: true });
}
