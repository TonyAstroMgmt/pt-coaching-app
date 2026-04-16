import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const plans = await prisma.savedMealPlan.findMany({
      include: {
        assignments: {
          include: { client: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(plans);
  } catch (error) {
    console.error("GET saved-meal-plans error:", error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, calories, protein, carbs, fat, planData } = body;

    if (!name || !planData) {
      return NextResponse.json({ error: "Name and plan data required" }, { status: 400 });
    }

    const plan = await prisma.savedMealPlan.create({
      data: {
        name,
        calories: parseInt(calories) || 0,
        protein: parseInt(protein) || 0,
        carbs: parseInt(carbs) || 0,
        fat: parseInt(fat) || 0,
        planData: typeof planData === "string" ? planData : JSON.stringify(planData),
      },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    console.error("POST saved-meal-plans error:", error);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
