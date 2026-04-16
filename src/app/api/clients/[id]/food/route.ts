import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const dateStr = url.searchParams.get("date");

    if (!dateStr) {
      return NextResponse.json({ error: "date query param required" }, { status: 400 });
    }

    const start = new Date(dateStr);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const entries = await prisma.foodEntry.findMany({
      where: {
        clientId: id,
        date: { gte: start, lt: end },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error("GET /food error:", error);
    return NextResponse.json({ error: "Failed to fetch food entries" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const entry = await prisma.foodEntry.create({
      data: {
        clientId: id,
        name: body.name,
        brand: body.brand || null,
        imageUrl: body.imageUrl || null,
        calories: Number(body.calories) || 0,
        protein: Number(body.protein) || 0,
        carbs: Number(body.carbs) || 0,
        fat: Number(body.fat) || 0,
        servingSize: body.servingSize || null,
        quantity: Number(body.quantity) || 1,
        mealType: body.mealType || "snack",
        source: body.source || "manual",
        barcode: body.barcode || null,
        date: new Date(body.date),
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error("POST /food error:", error);
    return NextResponse.json({ error: "Failed to create food entry" }, { status: 500 });
  }
}
