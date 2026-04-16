import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const submissions = await prisma.checkInSubmission.findMany({
      include: {
        template: { select: { name: true } },
        client: { select: { firstName: true, lastName: true } },
        responses: {
          include: { field: { select: { label: true, fieldType: true } } },
        },
      },
      orderBy: { submittedAt: "desc" },
      take: 50,
    });

    return NextResponse.json(submissions);
  } catch (error) {
    console.error("GET /api/check-ins/submissions error:", error);
    return NextResponse.json([], { status: 200 });
  }
}
