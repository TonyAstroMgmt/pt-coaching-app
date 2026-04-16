import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month"); // YYYY-MM

    if (!month) {
      return NextResponse.json({ error: "month param required" }, { status: 400 });
    }

    const [yearStr, monthStr] = month.split("-");
    const y = parseInt(yearStr);
    const m = parseInt(monthStr) - 1;
    const start = new Date(y, m, 1);
    const end = new Date(y, m + 1, 0, 23, 59, 59);

    const events = await prisma.calendarEvent.findMany({
      where: { date: { gte: start, lte: end } },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, date, startTime, endTime, allDay, color, notes } = body;

    if (!title || !date) {
      return NextResponse.json({ error: "Title and date required" }, { status: 400 });
    }

    const event = await prisma.calendarEvent.create({
      data: {
        title,
        date: new Date(date),
        startTime: allDay ? null : (startTime ?? null),
        endTime: allDay ? null : (endTime ?? null),
        allDay: allDay ?? false,
        color: color ?? "blue",
        notes: notes ?? null,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("POST /api/events error:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
