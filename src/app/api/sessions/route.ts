import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get("month"); // e.g. "2026-04"

    if (!monthParam) {
      return NextResponse.json({ error: "month parameter required (YYYY-MM)" }, { status: 400 });
    }

    const [yearStr, monthStr] = monthParam.split("-");
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);

    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json({ error: "Invalid month format" }, { status: 400 });
    }

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    const sessions = await prisma.coachSession.findMany({
      where: {
        date: { gte: startOfMonth, lte: endOfMonth },
      },
      include: {
        client: { select: { firstName: true, lastName: true } },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json(sessions);
  } catch (err) {
    console.error("GET /api/sessions error:", err);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientId, date, startTime, endTime, notes, color, forceBook } = body;

    if (!clientId || !date || !startTime || !endTime) {
      return NextResponse.json(
        { error: "clientId, date, startTime, and endTime are required" },
        { status: 400 }
      );
    }

    // Validate client exists
    const client = await prisma.client.findUnique({ where: { id: clientId } });
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // Check for time conflicts with existing sessions
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const existingSessions = await prisma.coachSession.findMany({
      where: { date: { gte: dayStart, lte: dayEnd }, status: { not: "cancelled" } },
      include: { client: { select: { firstName: true, lastName: true } } },
    });

    const newStartMin = parseInt(startTime.split(":")[0]) * 60 + parseInt(startTime.split(":")[1] || "0");
    const newEndMin = parseInt(endTime.split(":")[0]) * 60 + parseInt(endTime.split(":")[1] || "0");

    for (const existing of existingSessions) {
      const exStartMin = parseInt(existing.startTime.split(":")[0]) * 60 + parseInt(existing.startTime.split(":")[1] || "0");
      const exEndMin = parseInt(existing.endTime.split(":")[0]) * 60 + parseInt(existing.endTime.split(":")[1] || "0");

      if (newStartMin < exEndMin && newEndMin > exStartMin) {
        const clientName = existing.client ? `${existing.client.firstName} ${existing.client.lastName}` : "another client";
        return NextResponse.json(
          { error: `Time conflict: ${existing.startTime}–${existing.endTime} is already booked with ${clientName}` },
          { status: 409 }
        );
      }
    }

    // Check session limits (unless forceBook is true)
    if (!forceBook && client.sessionsPerMonth && client.clientType === "in_person") {
      const billingDay = client.billingDay ?? 1;
      const bookDate = new Date(date);
      const currentDay = bookDate.getDate();
      let periodStart: Date, periodEnd: Date;
      if (currentDay >= billingDay) {
        periodStart = new Date(bookDate.getFullYear(), bookDate.getMonth(), billingDay);
        periodEnd = new Date(bookDate.getFullYear(), bookDate.getMonth() + 1, billingDay - 1);
      } else {
        periodStart = new Date(bookDate.getFullYear(), bookDate.getMonth() - 1, billingDay);
        periodEnd = new Date(bookDate.getFullYear(), bookDate.getMonth(), billingDay - 1);
      }
      const usedThisPeriod = await prisma.coachSession.count({
        where: { clientId, date: { gte: periodStart, lte: periodEnd }, status: { not: "cancelled" } },
      });
      const totalAllowed = (client.sessionsPerMonth ?? 0) + (client.carryoverSessions ?? 0);
      if (usedThisPeriod >= totalAllowed) {
        return NextResponse.json({
          error: "over_limit",
          message: `${client.firstName} ${client.lastName} has used all ${totalAllowed} sessions this billing period (${usedThisPeriod} used). Book anyway?`,
          used: usedThisPeriod,
          total: totalAllowed,
        }, { status: 429 });
      }
    }

    const session = await prisma.coachSession.create({
      data: {
        clientId,
        date: new Date(date),
        startTime,
        endTime,
        notes: notes ?? null,
        color: color ?? "blue",
        status: "booked",
      },
      include: {
        client: { select: { firstName: true, lastName: true } },
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (err) {
    console.error("POST /api/sessions error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
