import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const tag = searchParams.get("tag") ?? "";

    const where: Record<string, unknown> = {};

    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }
    if (tag) {
      where.tags = { has: tag };
    }

    const exercises = await prisma.exercise.findMany({
      where,
      orderBy: { name: "asc" },
    });

    return NextResponse.json(exercises);
  } catch (err) {
    console.error("GET /api/exercises error:", err);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, videoUrl, videoFile, tags } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const exercise = await prisma.exercise.create({
      data: {
        name,
        description: description ?? null,
        videoUrl: videoUrl ?? null,
        videoFile: videoFile ?? null,
        tags: tags ?? [],
      },
    });

    return NextResponse.json(exercise, { status: 201 });
  } catch (err) {
    console.error("POST /api/exercises error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
