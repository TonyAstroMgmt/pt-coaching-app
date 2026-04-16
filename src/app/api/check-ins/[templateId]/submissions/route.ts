import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  const { templateId } = await params;
  const submissions = await prisma.checkInSubmission.findMany({
    where: { templateId },
    include: {
      responses: { include: { field: true } },
      template: { include: { fields: { orderBy: { order: "asc" } } } },
    },
    orderBy: { submittedAt: "desc" },
  });
  return NextResponse.json(submissions);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  const { templateId } = await params;
  const body = await request.json();
  const { responses, clientId } = body;

  if (!responses || !Array.isArray(responses)) {
    return NextResponse.json({ error: "Responses required" }, { status: 400 });
  }

  const submission = await prisma.$transaction(async (tx) => {
    const sub = await tx.checkInSubmission.create({
      data: {
        templateId,
        ...(clientId ? { clientId } : {}),
      },
    });

    // Fetch template fields so we can detect weight fields
    const templateFields = await tx.checkInField.findMany({
      where: { templateId },
    });
    const fieldMap = new Map(templateFields.map((f) => [f.id, f]));

    for (const resp of responses) {
      await tx.checkInResponse.create({
        data: {
          submissionId: sub.id,
          fieldId: resp.fieldId,
          value: resp.value ?? null,
          imageUrl: resp.imageUrl ?? null,
        },
      });

      // Auto-create weight log if this is a numeric weight field and clientId exists
      if (clientId) {
        const field = fieldMap.get(resp.fieldId);
        if (
          field &&
          field.fieldType === "NUMBER" &&
          field.label.toLowerCase().includes("weight") &&
          resp.value
        ) {
          const parsed = parseFloat(resp.value);
          if (!isNaN(parsed)) {
            await tx.clientWeightLog.create({
              data: {
                clientId,
                weight: parsed,
                date: new Date(),
              },
            });
          }
        }
      }
    }

    return tx.checkInSubmission.findUnique({
      where: { id: sub.id },
      include: {
        responses: { include: { field: true } },
        template: true,
      },
    });
  });

  // Update lastCheckInAt on the client
  if (clientId) {
    await prisma.client.update({
      where: { id: clientId },
      data: { lastCheckInAt: new Date() },
    }).catch(() => {});
  }

  return NextResponse.json(submission, { status: 201 });
}
