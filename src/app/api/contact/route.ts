import { NextResponse } from "next/server";
import { Resend } from "resend";

const contactEmail = "nileshkowe27@gmail.com";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Provide a JSON message." }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  const { name, email, message } = fields;
  if (
    typeof name !== "string" || !name.trim() || name.length > 150 ||
    typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof message !== "string" || !message.trim() || message.length > 5000
  ) {
    return NextResponse.json({ error: "Provide a name, valid email address and message." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "This form cannot send messages here. Please email Nilesh directly.", email: contactEmail },
      { status: 503 },
    );
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
      to: process.env.RESEND_TO_EMAIL || contactEmail,
      replyTo: email,
      subject: "New portfolio inquiry",
      text: `Name: ${name.trim()}\nEmail: ${email}\n\n${message.trim()}`,
    });
    if (!error) return NextResponse.json({ success: true });
  } catch {
    // Return the direct email address if the provider cannot accept the message.
  }

  return NextResponse.json(
    { error: "The message could not be sent. Please email Nilesh directly.", email: contactEmail },
    { status: 502 },
  );
}
