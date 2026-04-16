import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const meal = await prisma.meal.findUnique({
    where: { id },
    include: {
      ingredients: { include: { ingredient: true } },
    },
  });

  if (!meal) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(meal);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Auth check disabled for development
  // const session = await getServerSession(authOptions);
  // if (!session || session.user.role !== "COACH") {
  //   return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // }

  const { id } = await params;
  const body = await request.json();
  const { name, description, imageUrl, calories, protein, carbs, fat, category, ingredients } =
    body;

  const meal = await prisma.$transaction(async (tx) => {
    const updated = await tx.meal.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(calories !== undefined && { calories: parseInt(calories) }),
        ...(protein !== undefined && { protein: parseFloat(protein) }),
        ...(carbs !== undefined && { carbs: parseFloat(carbs) }),
        ...(fat !== undefined && { fat: parseFloat(fat) }),
        ...(category && { category }),
      },
    });

    if (ingredients && Array.isArray(ingredients)) {
      await tx.mealIngredient.deleteMany({ where: { mealId: id } });

      for (const ing of ingredients) {
        if (!ing.name || !ing.quantity) continue;

        const ingredient = await tx.ingredient.upsert({
          where: { name: ing.name.toLowerCase().trim() },
          update: {},
          create: { name: ing.name.toLowerCase().trim() },
        });

        await tx.mealIngredient.create({
          data: {
            mealId: updated.id,
            ingredientId: ingredient.id,
            quantity: ing.quantity,
          },
        });
      }
    }

    return tx.meal.findUnique({
      where: { id },
      include: {
        ingredients: { include: { ingredient: true } },
      },
    });
  });

  return NextResponse.json(meal);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Auth check disabled for development
  // const session = await getServerSession(authOptions);
  // if (!session || session.user.role !== "COACH") {
  //   return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // }

  const { id } = await params;
  await prisma.meal.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
