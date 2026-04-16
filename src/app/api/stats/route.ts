import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [meals, exercises, programs, templates, clients] = await Promise.all([
      prisma.meal.count(),
      prisma.exercise.count(),
      prisma.program.count(),
      prisma.checkInTemplate.count(),
      prisma.client.count(),
    ]);

    // Count clients grouped by month (createdAt)
    const allClients = await prisma.client.findMany({ select: { createdAt: true } });

    // Group by month
    const growthMap = new Map<string, number>();
    let cumulative = 0;
    // Sort by date, group by YYYY-MM, track cumulative count
    allClients.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    for (const c of allClients) {
      const key = `${c.createdAt.getFullYear()}-${String(c.createdAt.getMonth() + 1).padStart(2, "0")}`;
      growthMap.set(key, (growthMap.get(key) ?? 0) + 1);
    }
    // Convert to cumulative
    const clientGrowth: { month: string; count: number }[] = [];
    cumulative = 0;
    for (const [month, added] of growthMap) {
      cumulative += added;
      clientGrowth.push({ month, count: cumulative });
    }

    // Today's sessions
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const todaySessions = await prisma.coachSession.findMany({
      where: { date: { gte: todayStart, lte: todayEnd }, status: { not: "cancelled" } },
      include: { client: { select: { firstName: true, lastName: true } } },
      orderBy: { startTime: "asc" },
    });

    // This month's session stats
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0, 23, 59, 59);
    const monthBooked = await prisma.coachSession.count({
      where: { date: { gte: monthStart, lte: monthEnd }, status: { not: "cancelled" } },
    });

    // Active clients count
    const activeClients = await prisma.client.count({ where: { inviteStatus: "ACCEPTED" } });

    // Clients with check-ins due today
    const todayDayName = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
    const checkInsDue = await prisma.client.findMany({
      where: { checkInDay: todayDayName, inviteStatus: "ACCEPTED" },
      select: { id: true, firstName: true, lastName: true, lastCheckInAt: true },
    });
    const checkInAlerts = checkInsDue.filter(c => {
      if (!c.lastCheckInAt) return true;
      return new Date().toDateString() !== c.lastCheckInAt.toDateString();
    }).map(c => ({ id: c.id, name: `${c.firstName} ${c.lastName}` }));

    return NextResponse.json({
      clients,
      activeClients,
      meals,
      exercises,
      programs,
      templates,
      clientGrowth,
      todaySessions,
      monthBooked,
      checkInAlerts,
    });
  } catch {
    return NextResponse.json({
      clients: 0,
      activeClients: 0,
      meals: 0,
      exercises: 0,
      programs: 0,
      templates: 0,
      clientGrowth: [],
      todaySessions: [],
      monthBooked: 0,
    });
  }
}
