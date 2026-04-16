import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const plan = await prisma.savedMealPlan.findUnique({
      where: { id },
      include: {
        assignments: {
          include: { client: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    });
    if (!plan) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(plan);
  } catch (error) {
    console.error("GET saved-meal-plans/[id] error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle assign to client
    if (body.action === "assign" && body.clientId) {
      const planData = await prisma.savedMealPlan.findUnique({ where: { id } });
      if (!planData) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

      await prisma.clientMealPlan.create({
        data: {
          clientId: body.clientId,
          savedPlanId: id,
          planData: planData.planData,
        },
      });
      return NextResponse.json({ success: true });
    }

    // Handle duplicate
    if (body.action === "duplicate") {
      const original = await prisma.savedMealPlan.findUnique({ where: { id } });
      if (!original) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

      const copy = await prisma.savedMealPlan.create({
        data: {
          name: `${original.name} (Copy)`,
          calories: original.calories,
          protein: original.protein,
          carbs: original.carbs,
          fat: original.fat,
          planData: original.planData,
        },
      });
      return NextResponse.json(copy, { status: 201 });
    }

    // Handle rename
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = body.name;
    const plan = await prisma.savedMealPlan.update({ where: { id }, data });
    return NextResponse.json(plan);
  } catch (error) {
    console.error("PUT saved-meal-plans/[id] error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.savedMealPlan.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE saved-meal-plans/[id] error:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
