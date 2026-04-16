import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const plans = await prisma.clientMacroPlan.findMany({
      where: { clientId: id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(plans);
  } catch (error) {
    console.error("GET macro-plan error:", error);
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
    const { name, calories, protein, carbs, fat, notes } = body;

    if (!calories || !protein || !carbs || !fat) {
      return NextResponse.json({ error: "All macro values required" }, { status: 400 });
    }

    // Deactivate any existing active plans
    await prisma.clientMacroPlan.updateMany({
      where: { clientId: id, active: true },
      data: { active: false },
    });

    const plan = await prisma.clientMacroPlan.create({
      data: {
        clientId: id,
        name: name || "Macro Plan",
        calories: parseInt(calories),
        protein: parseInt(protein),
        carbs: parseInt(carbs),
        fat: parseInt(fat),
        notes: notes ?? null,
        active: true,
      },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    console.error("POST macro-plan error:", error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { planId } = body;
    if (!planId) return NextResponse.json({ error: "planId required" }, { status: 400 });

    await prisma.clientMacroPlan.delete({ where: { id: planId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE macro-plan error:", error);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
