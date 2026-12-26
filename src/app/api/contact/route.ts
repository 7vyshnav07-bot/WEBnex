import { NextRequest, NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/contact-schema";
import { buildClientConfirmationEmail, buildContactEmail } from "@/lib/contact-email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  let originHost = "";
  try { if (origin) originHost = new URL(origin).host; } catch { originHost = ""; }
  if (!originHost || originHost !== request.headers.get("host")) {
    return NextResponse.json({ error: "This request could not be verified." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return NextResponse.json({ error: "Unsupported request format." }, { status: 415 });
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) return NextResponse.json({ error: "Message is too large." }, { status: 413 });

  let body: unknown;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 12_000) return NextResponse.json({ error: "Message is too large." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }
  const result = contactMessageSchema.safeParse(body);
  if (!result.success) return NextResponse.json({ error: "Please check the form fields and try again." }, { status: 400 });
  if (result.data.website) return NextResponse.json({ ok: true });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const to = process.env.BUSINESS_EMAIL ?? process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "7vyshnav07@gmail.com";
  if (!apiKey || !from || !to) return NextResponse.json({ error: "Email delivery is not configured yet. Please use the email address shown on the contact page." }, { status: 503 });

  const message = buildContactEmail(result.data);
  const confirmation = buildClientConfirmationEmail(result.data, to);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: result.data.email, ...message }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Contact email provider rejected a message", { status: response.status });
      return NextResponse.json({ error: "We couldn’t send your message right now. Please try again or email us directly." }, { status: 502 });
    }
    let confirmationSent = false;
    try {
      const confirmationResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [result.data.email], reply_to: to, ...confirmation }),
        signal: AbortSignal.timeout(8_000),
        cache: "no-store",
      });
      confirmationSent = confirmationResponse.ok;
      if (!confirmationResponse.ok) console.error("Client confirmation email was rejected", { status: confirmationResponse.status });
    } catch {
      console.error("Client confirmation email request failed");
    }
    return NextResponse.json({ ok: true, confirmationSent });
  } catch {
    console.error("Contact email provider request failed");
    return NextResponse.json({ error: "We couldn’t send your message right now. Please try again or email us directly." }, { status: 502 });
  }
}



