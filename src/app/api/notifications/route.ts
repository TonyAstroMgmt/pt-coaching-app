import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Auto-generate notifications based on current state
    await generateAutoNotifications();

    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    const unreadCount = await prisma.notification.count({ where: { read: false } });

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error("GET notifications error:", error);
    return NextResponse.json({ notifications: [], unreadCount: 0 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.action === "markAllRead") {
      await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
      return NextResponse.json({ success: true });
    }

    if (body.id) {
      await prisma.notification.update({ where: { id: body.id }, data: { read: true } });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  } catch (error) {
    console.error("PUT notifications error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

async function generateAutoNotifications() {
  const now = new Date();
  const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

  // 1. Session reminders (sessions within the next hour)
  const todaySessions = await prisma.coachSession.findMany({
    where: { date: { gte: todayStart, lte: todayEnd }, status: "booked" },
    include: { client: { select: { firstName: true, lastName: true } } },
  });

  for (const session of todaySessions) {
    const [h, m] = session.startTime.split(":").map(Number);
    const sessionTime = new Date(todayStart);
    sessionTime.setHours(h, m, 0, 0);

    // Check if session is within the next hour
    if (sessionTime > now && sessionTime <= oneHourFromNow) {
      const existing = await prisma.notification.findFirst({
        where: {
          type: "session_reminder",
          title: { contains: session.id },
          createdAt: { gte: todayStart },
        },
      });

      if (!existing) {
        const clientName = session.client ? `${session.client.firstName} ${session.client.lastName}` : "Client";
        const minutesUntil = Math.round((sessionTime.getTime() - now.getTime()) / 60000);
        await prisma.notification.create({
          data: {
            type: "session_reminder",
            title: `Session in ${minutesUntil} min — ${session.id}`,
            message: `${clientName} at ${session.startTime}`,
            linkUrl: "/calendar",
          },
        });
      }
    }
  }

  // 2. Check-in day reminders
  const todayDayName = now.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  const checkInClients = await prisma.client.findMany({
    where: { checkInDay: todayDayName, inviteStatus: "ACCEPTED" },
    select: { id: true, firstName: true, lastName: true, lastCheckInAt: true },
  });

  for (const client of checkInClients) {
    const doneToday = client.lastCheckInAt && new Date(client.lastCheckInAt).toDateString() === now.toDateString();
    if (!doneToday) {
      const existing = await prisma.notification.findFirst({
        where: { type: "check_in_due", title: { contains: client.id }, createdAt: { gte: todayStart } },
      });
      if (!existing) {
        await prisma.notification.create({
          data: {
            type: "check_in_due",
            title: `Check-in due — ${client.id}`,
            message: `${client.firstName} ${client.lastName}'s check-in day`,
            linkUrl: `/clients/${client.id}`,
          },
        });
      }
    }
  }

  // 3. Sessions running low
  const inPersonClients = await prisma.client.findMany({
    where: { clientType: "in_person", sessionsPerMonth: { not: null }, inviteStatus: "ACCEPTED" },
    select: { id: true, firstName: true, lastName: true, sessionsPerMonth: true, carryoverSessions: true, billingDay: true },
  });

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  for (const client of inPersonClients) {
    const used = await prisma.coachSession.count({
      where: { clientId: client.id, date: { gte: monthStart, lte: monthEnd }, status: { not: "cancelled" } },
    });
    const total = (client.sessionsPerMonth ?? 0) + (client.carryoverSessions ?? 0);
    const remaining = total - used;

    if (remaining <= 1 && remaining >= 0) {
      const existing = await prisma.notification.findFirst({
        where: { type: "sessions_low", title: { contains: client.id }, createdAt: { gte: todayStart } },
      });
      if (!existing) {
        await prisma.notification.create({
          data: {
            type: "sessions_low",
            title: `Sessions low — ${client.id}`,
            message: `${client.firstName} ${client.lastName} has ${remaining} session${remaining !== 1 ? "s" : ""} remaining`,
            linkUrl: `/clients/${client.id}`,
          },
        });
      }
    }
  }
}
