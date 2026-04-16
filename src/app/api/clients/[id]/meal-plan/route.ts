import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMealPlan } from "@/lib/meal-planner";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const plan = await prisma.clientMealPlan.findFirst({
      where: { clientId: id },
      orderBy: { createdAt: "desc" },
    });

    if (!plan) {
      return NextResponse.json(null);
    }

    return NextResponse.json({
      ...plan,
      planData: JSON.parse(plan.planData),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch meal plan" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { calories, protein, carbs, fat, lockedMeals, excludedIngredients, excludedMealIds, dietaryFilter } = body;

    const meals = await prisma.meal.findMany({
      include: {
        ingredients: {
          include: { ingredient: true },
        },
      },
    });

    const serializedMeals = meals.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    }));

    const plan = generateMealPlan(
      serializedMeals,
      parseInt(calories),
      parseInt(protein),
      parseInt(carbs),
      parseInt(fat),
      lockedMeals ?? [],
      excludedIngredients ?? [],
      excludedMealIds ?? [],
      dietaryFilter ?? ""
    );

    const saved = await prisma.clientMealPlan.create({
      data: {
        clientId: id,
        planData: JSON.stringify(plan),
      },
    });

    return NextResponse.json({
      ...saved,
      planData: plan,
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate meal plan" },
      { status: 500 }
    );
  }
}
