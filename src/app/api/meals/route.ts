import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  // Auth check disabled for development
  // const session = await getServerSession(authOptions);
  // if (!session) {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "50");
  const category = searchParams.get("category");

  const where = category ? { category } : {};

  const [meals, total] = await Promise.all([
    prisma.meal.findMany({
      where,
      include: {
        ingredients: {
          include: { ingredient: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.meal.count({ where }),
  ]);

  return NextResponse.json({ meals, total, page, limit });
}

export async function POST(request: NextRequest) {
  // Auth check disabled for development
  // const session = await getServerSession(authOptions);
  // if (!session || session.user.role !== "COACH") {
  //   return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // }

  const body = await request.json();
  const { name, description, imageUrl, calories, protein, carbs, fat, category, ingredients } =
    body;

  if (!name || calories === undefined || protein === undefined || carbs === undefined || fat === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const meal = await prisma.$transaction(async (tx) => {
    const newMeal = await tx.meal.create({
      data: {
        name,
        description: description ?? null,
        imageUrl: imageUrl ?? null,
        calories: parseInt(calories),
        protein: parseFloat(protein),
        carbs: parseFloat(carbs),
        fat: parseFloat(fat),
        category: category ?? "dinner",
      },
    });

    if (ingredients && Array.isArray(ingredients)) {
      for (const ing of ingredients) {
        if (!ing.name || !ing.quantity) continue;

        const ingredient = await tx.ingredient.upsert({
          where: { name: ing.name.toLowerCase().trim() },
          update: {},
          create: { name: ing.name.toLowerCase().trim() },
        });

        await tx.mealIngredient.create({
          data: {
            mealId: newMeal.id,
            ingredientId: ingredient.id,
            quantity: ing.quantity,
          },
        });
      }
    }

    return tx.meal.findUnique({
      where: { id: newMeal.id },
      include: {
        ingredients: { include: { ingredient: true } },
      },
    });
  });

  return NextResponse.json(meal, { status: 201 });
}
