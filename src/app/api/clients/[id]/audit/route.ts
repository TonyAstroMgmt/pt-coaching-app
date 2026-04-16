import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const audits = await prisma.weeklyAudit.findMany({
      where: { clientId: id },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(audits);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch audits" },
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
    const { scheduleInput } = body;

    if (!scheduleInput) {
      return NextResponse.json({ error: "Missing scheduleInput" }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const client = await prisma.client.findUnique({ where: { id } });
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const schedule = JSON.parse(scheduleInput);

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{
        role: "user",
        content: `You are a personal training assistant. Analyze this client's weekly schedule and recommend the best times for training sessions and meal prep.

Client Goals: ${client.goals || "General fitness"}

Weekly Schedule:
${JSON.stringify(schedule, null, 2)}

Provide:
1. Recommended training times for each day (aim for 3-5 sessions per week)
2. Best meal prep windows
3. Recovery and rest day recommendations
4. Any scheduling conflicts to be aware of

Format your response in clear sections with specific times.`,
      }],
    });

    const recommendation = message.content[0].type === "text" ? message.content[0].text : "";

    const audit = await prisma.weeklyAudit.create({
      data: {
        clientId: id,
        scheduleInput,
        recommendation,
      },
    });

    return NextResponse.json(audit, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create audit" },
      { status: 500 }
    );
  }
}
