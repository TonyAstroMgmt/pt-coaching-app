import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const assignments = await prisma.clientProgram.findMany({
      where: { clientId: id },
      include: {
        program: {
          include: {
            days: {
              include: { exercises: { orderBy: { order: "asc" } } },
              orderBy: { dayNumber: "asc" },
            },
          },
        },
      },
    });
    return NextResponse.json(assignments);
  } catch (error) {
    console.error("GET /api/clients/[id]/programs error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle remove action
    if (body.action === "remove" && body.clientProgramId) {
      await prisma.clientProgram.delete({
        where: { id: body.clientProgramId },
      });
      return NextResponse.json({ success: true });
    }

    // Handle assign
    const { programId } = body;
    if (!programId) {
      return NextResponse.json({ error: "Missing programId" }, { status: 400 });
    }

    // Check for duplicate assignment
    const existing = await prisma.clientProgram.findFirst({
      where: { clientId: id, programId },
    });
    if (existing) {
      return NextResponse.json({ error: "Program already assigned to this client" }, { status: 409 });
    }

    const assignment = await prisma.clientProgram.create({
      data: { clientId: id, programId },
      include: {
        program: {
          include: {
            days: {
              include: { exercises: { orderBy: { order: "asc" } } },
              orderBy: { dayNumber: "asc" },
            },
          },
        },
      },
    });

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error("POST /api/clients/[id]/programs error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to manage program assignment" },
      { status: 500 }
    );
  }
}
