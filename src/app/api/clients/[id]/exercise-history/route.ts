import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const name = searchParams.get("exerciseName");

    if (!name) {
      return NextResponse.json({ error: "Missing exerciseName query parameter" }, { status: 400 });
    }

    const history = await prisma.workoutExerciseLog.findMany({
      where: {
        exerciseName: { equals: name, mode: "insensitive" },
        workoutLog: { clientId: id },
      },
      include: {
        sets: { orderBy: { setNumber: "asc" } },
        workoutLog: { select: { date: true } },
      },
      orderBy: { workoutLog: { date: "desc" } },
      take: 10,
    });

    return NextResponse.json(history);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch exercise history" },
      { status: 500 }
    );
  }
}
