import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const logs = await prisma.clientDailyLog.findMany({
      where: { clientId: id },
      orderBy: { date: "asc" },
    });
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch daily logs" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { date, steps, waterMl } = body;

    if (!date) {
      return NextResponse.json({ error: "Missing date" }, { status: 400 });
    }

    const log = await prisma.clientDailyLog.upsert({
      where: {
        clientId_date: { clientId: id, date: new Date(date) },
      },
      update: {
        steps: steps ?? null,
        waterMl: waterMl ?? null,
      },
      create: {
        clientId: id,
        date: new Date(date),
        steps: steps ?? null,
        waterMl: waterMl ?? null,
      },
    });

    return NextResponse.json(log);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save daily log" },
      { status: 500 }
    );
  }
}
