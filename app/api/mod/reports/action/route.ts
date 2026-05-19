import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isModerator } from "@/lib/isModerator";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (!(await isModerator(session.user.id))) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { reportId, action, response } = await req.json();

  if (!reportId || !action) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (!["APPROVED", "DENIED"].includes(action)) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      reportedUser: { select: { username: true } },
      game: { select: { title: true } },
    },
  });

  if (!report) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  if (report.status !== "OPEN") return NextResponse.json({ error: "Report is already resolved." }, { status: 400 });

  const subjectName = report.type === "GAME"
    ? (report.game?.title ?? "Unknown game")
    : (report.reportedUser?.username ?? "Unknown user");

  await prisma.$transaction([
    prisma.report.update({
      where: { id: reportId },
      data: {
        status: action,
        reviewedById: session.user.id,
        reviewedAt: new Date(),
        response: response ?? null,
      },
    }),
    prisma.notification.create({
      data: {
        userId: report.reporterId,
        type: "REPORT_RESOLVED",
        payload: {
          reportId,
          reportType: report.type,
          action,
          subjectName,
          response: response ?? null,
        },
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}