import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; entryId: string }> }
) {
  try {
    const { id, entryId } = await params;
    const body = await request.json();

    // Verify ownership
    const existing = await prisma.foodEntry.findFirst({
      where: { id: entryId, clientId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updated = await prisma.foodEntry.update({
      where: { id: entryId },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.brand !== undefined && { brand: body.brand }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.calories !== undefined && { calories: Number(body.calories) }),
        ...(body.protein !== undefined && { protein: Number(body.protein) }),
        ...(body.carbs !== undefined && { carbs: Number(body.carbs) }),
        ...(body.fat !== undefined && { fat: Number(body.fat) }),
        ...(body.servingSize !== undefined && { servingSize: body.servingSize }),
        ...(body.quantity !== undefined && { quantity: Number(body.quantity) }),
        ...(body.mealType !== undefined && { mealType: body.mealType }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /food/[entryId] error:", error);
    return NextResponse.json({ error: "Failed to update food entry" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; entryId: string }> }
) {
  try {
    const { id, entryId } = await params;

    const existing = await prisma.foodEntry.findFirst({
      where: { id: entryId, clientId: id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.foodEntry.delete({ where: { id: entryId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /food/[entryId] error:", error);
    return NextResponse.json({ error: "Failed to delete food entry" }, { status: 500 });
  }
}
