import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const barcode = searchParams.get("barcode") ?? "";

    if (barcode) {
      const food = await prisma.savedFood.findFirst({ where: { barcode } });
      return NextResponse.json(food ? [food] : []);
    }

    const foods = await prisma.savedFood.findMany({
      where: search ? { name: { contains: search, mode: "insensitive" } } : {},
      orderBy: { name: "asc" },
      take: 20,
    });
    return NextResponse.json(foods);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, brand, calories, protein, carbs, fat, servingSize, barcode, imageUrl } = body;

    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

    const food = await prisma.savedFood.create({
      data: {
        name, brand: brand ?? null,
        calories: parseFloat(calories) || 0, protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0, fat: parseFloat(fat) || 0,
        servingSize: servingSize ?? null, barcode: barcode ?? null, imageUrl: imageUrl ?? null,
      },
    });
    return NextResponse.json(food, { status: 201 });
  } catch (err) {
    console.error("POST saved-foods error:", err);
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
