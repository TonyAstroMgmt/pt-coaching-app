import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Find all check-in responses for this client where field type is IMAGE and imageUrl exists
    const responses = await prisma.checkInResponse.findMany({
      where: {
        imageUrl: { not: null },
        field: { fieldType: "IMAGE" },
        submission: { clientId: id },
      },
      include: {
        field: { select: { label: true } },
        submission: { select: { submittedAt: true } },
      },
      orderBy: { submission: { submittedAt: "desc" } },
    });

    const photos = responses.map((r) => ({
      id: r.id,
      imageUrl: r.imageUrl!,
      label: r.field.label,
      date: r.submission.submittedAt.toISOString(),
    }));

    return NextResponse.json(photos);
  } catch (error) {
    console.error("GET /api/clients/[id]/photos error:", error);
    return NextResponse.json([], { status: 200 });
  }
}
