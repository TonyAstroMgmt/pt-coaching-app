import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMealPlan } from "@/lib/meal-planner";

export async function POST(request: NextRequest) {
  // Auth check disabled for development
  // const session = await getServerSession(authOptions);
  // if (!session) {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  const body = await request.json();
  const { calories, protein, carbs, fat, lockedMeals, excludedIngredients, excludedMealIds, dietaryFilter, likedIngredients, mealsPerDay } = body;

  if (!calories || !protein || !carbs || !fat) {
    return NextResponse.json({ error: "Missing macro targets" }, { status: 400 });
  }

  const meals = await prisma.meal.findMany({
    include: {
      ingredients: { include: { ingredient: true } },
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
    dietaryFilter ?? "",
    likedIngredients ?? [],
    parseInt(mealsPerDay) || 3
  );

  return NextResponse.json(plan);
}
