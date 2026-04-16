import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";

    const where = search
      ? {
          OR: [
            { firstName: { contains: search, mode: "insensitive" as const } },
            { lastName: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const clients = await prisma.client.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(clients);
  } catch (err) {
    console.error("GET /api/clients error:", err);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, dateOfBirth, gender, notes, goals, clientType, sessionsPerMonth } = body;

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ error: "First name, last name, and email are required" }, { status: 400 });
    }

    const existing = await prisma.client.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "A client with this email already exists" }, { status: 409 });
    }

    const client = await prisma.client.create({
      data: {
        firstName,
        lastName,
        email,
        phone: phone ?? null,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        gender: gender ?? null,
        notes: notes ?? null,
        goals: goals ?? null,
        clientType: clientType ?? "online",
        sessionsPerMonth: sessionsPerMonth ? parseInt(sessionsPerMonth) : null,
        billingDay: body.billingDay ? parseInt(body.billingDay) : null,
        color: body.color ?? "blue",
        checkInDay: body.checkInDay ?? null,
      },
    });

    return NextResponse.json(client, { status: 201 });
  } catch (err) {
    console.error("POST /api/clients error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
