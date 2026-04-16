import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const barcode = url.searchParams.get("barcode");

    if (!barcode) {
      return NextResponse.json({ error: "barcode query param required" }, { status: 400 });
    }

    const response = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(barcode)}.json`
    );

    if (!response.ok) {
      return NextResponse.json({ found: false });
    }

    const data = await response.json();

    if (data.status !== 1 || !data.product) {
      return NextResponse.json({ found: false });
    }

    const p = data.product;
    const nutrients = p.nutriments || {};

    // Check if we have at least calories
    const calories = nutrients["energy-kcal_100g"] ?? nutrients["energy-kcal"] ?? null;

    if (calories === null) {
      return NextResponse.json({ found: false });
    }

    return NextResponse.json({
      found: true,
      product: {
        name: p.product_name || "Unknown Product",
        brand: p.brands || null,
        imageUrl: p.image_front_url || p.image_url || null,
        calories: Math.round(Number(calories) || 0),
        protein: Math.round((Number(nutrients.proteins_100g) || 0) * 10) / 10,
        carbs: Math.round((Number(nutrients.carbohydrates_100g) || 0) * 10) / 10,
        fat: Math.round((Number(nutrients.fat_100g) || 0) * 10) / 10,
      },
    });
  } catch (error) {
    console.error("Food lookup error:", error);
    return NextResponse.json({ found: false });
  }
}
