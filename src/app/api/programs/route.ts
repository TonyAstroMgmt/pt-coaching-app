import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const programs = await prisma.program.findMany({
    include: {
      days: {
        include: { exercises: { orderBy: { order: "asc" } } },
        orderBy: { dayNumber: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(programs);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, description, days } = body;

  if (!name) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const program = await prisma.$transaction(async (tx) => {
    const prog = await tx.program.create({
      data: { name, description: description ?? null },
    });

    if (days && Array.isArray(days)) {
      for (const day of days) {
        const d = await tx.programDay.create({
          data: { programId: prog.id, dayNumber: day.dayNumber, name: day.name },
        });

        if (day.exercises && Array.isArray(day.exercises)) {
          for (const ex of day.exercises) {
            await tx.programExercise.create({
              data: {
                dayId: d.id,
                order: ex.order,
                exerciseName: ex.exerciseName,
                exerciseId: ex.exerciseId ?? null,
                sets: ex.sets,
                reps: ex.reps,
                restSeconds: ex.restSeconds ?? null,
                notes: ex.notes ?? null,
              },
            });
          }
        }
      }
    }

    return tx.program.findUnique({
      where: { id: prog.id },
      include: {
        days: {
          include: { exercises: { orderBy: { order: "asc" } } },
          orderBy: { dayNumber: "asc" },
        },
      },
    });
  });

  return NextResponse.json(program, { status: 201 });
}
