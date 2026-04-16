import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const logs = await prisma.clientWorkoutLog.findMany({
      where: { clientId: id },
      orderBy: { date: "desc" },
      include: {
        exercises: {
          include: { sets: { orderBy: { setNumber: "asc" } } },
          orderBy: { order: "asc" },
        },
      },
    });
    return NextResponse.json(logs);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch workout logs" },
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
    const { name, date, notes, programDayId, exercises } = body;

    if (!name || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const log = await tx.clientWorkoutLog.create({
        data: {
          clientId: id,
          date: new Date(date),
          name,
          programDayId: programDayId ?? null,
          notes: notes ?? null,
        },
      });

      if (exercises && Array.isArray(exercises)) {
        for (const ex of exercises) {
          const exLog = await tx.workoutExerciseLog.create({
            data: {
              workoutLogId: log.id,
              exerciseName: ex.exerciseName,
              exerciseId: ex.exerciseId ?? null,
              order: ex.order,
            },
          });

          if (ex.sets && Array.isArray(ex.sets)) {
            for (const set of ex.sets) {
              await tx.workoutSetLog.create({
                data: {
                  exerciseLogId: exLog.id,
                  setNumber: set.setNumber,
                  weight: set.weight ?? null,
                  reps: set.reps ?? null,
                  completed: set.completed ?? true,
                },
              });
            }
          }
        }
      }

      return tx.clientWorkoutLog.findUnique({
        where: { id: log.id },
        include: {
          exercises: {
            include: { sets: { orderBy: { setNumber: "asc" } } },
            orderBy: { order: "asc" },
          },
        },
      });
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create workout log" },
      { status: 500 }
    );
  }
}
