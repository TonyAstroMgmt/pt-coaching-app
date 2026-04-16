import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = await prisma.client.findUnique({ where: { id } });

    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    // TODO: Integrate a real email provider (e.g. Resend, SendGrid, Nodemailer)
    // For now, we mark the invite as sent and log the action.
    // In production, this would send an email with a signup link like:
    // https://yoursite.com/join?invite=<token>&email=<client.email>

    console.log(`[INVITE] Would send invite email to: ${client.email}`);
    console.log(`[INVITE] Client: ${client.firstName} ${client.lastName}`);

    const updated = await prisma.client.update({
      where: { id },
      data: {
        inviteStatus: "SENT",
        invitedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Invite marked as sent to ${client.email}. Email delivery will be enabled when an email provider is configured.`,
      client: updated,
    });
  } catch (err) {
    console.error("POST /api/clients/[id]/invite error:", err);
    return NextResponse.json({ error: "Failed to send invite" }, { status: 500 });
  }
}
