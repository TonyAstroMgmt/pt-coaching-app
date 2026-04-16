import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const client = await prisma.client.findUnique({ where: { id } });
  if (!client) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(client);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { firstName, lastName, email, phone, dateOfBirth, gender, notes, goals } = body;

    const client = await prisma.client.update({
      where: { id },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(email && { email }),
        ...(phone !== undefined && { phone }),
        ...(dateOfBirth !== undefined && { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null }),
        ...(gender !== undefined && { gender }),
        ...(notes !== undefined && { notes }),
        ...(goals !== undefined && { goals }),
        ...(body.checkInDay !== undefined && { checkInDay: body.checkInDay }),
        ...(body.checkInTemplateId !== undefined && { checkInTemplateId: body.checkInTemplateId }),
        ...(body.lastCheckInAt !== undefined && { lastCheckInAt: body.lastCheckInAt ? new Date(body.lastCheckInAt) : null }),
      },
    });

    return NextResponse.json(client);
  } catch (err) {
    console.error("PUT /api/clients error:", err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.client.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
