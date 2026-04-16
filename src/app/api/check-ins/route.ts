import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const templates = await prisma.checkInTemplate.findMany({
      include: {
        fields: { orderBy: { order: "asc" } },
        submissions: { orderBy: { submittedAt: "desc" }, take: 5 },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(templates);
  } catch (err) {
    console.error("GET /api/check-ins error:", err);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, fields } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const template = await prisma.$transaction(async (tx) => {
      const tmpl = await tx.checkInTemplate.create({
        data: { name, description: description ?? null },
      });

      if (fields && Array.isArray(fields)) {
        for (const field of fields) {
          await tx.checkInField.create({
            data: {
              templateId: tmpl.id,
              label: field.label,
              fieldType: field.fieldType,
              order: field.order,
              required: field.required ?? false,
            },
          });
        }
      }

      return tx.checkInTemplate.findUnique({
        where: { id: tmpl.id },
        include: { fields: { orderBy: { order: "asc" } } },
      });
    });

    return NextResponse.json(template, { status: 201 });
  } catch (err) {
    console.error("POST /api/check-ins error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
