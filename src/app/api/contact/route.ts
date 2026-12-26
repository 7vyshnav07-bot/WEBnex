import { NextRequest, NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/contact-schema";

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

  const data = result.data;
  const subject = data.kind === "quote"
    ? `Website project enquiry — ${data.businessName.replace(/[\r\n\t]+/g, " ").slice(0, 120)}`
    : `Website contact query from ${data.name.replace(/[\r\n\t]+/g, " ").slice(0, 100)}`;
  const text = data.kind === "quote"
    ? ["Website project enquiry", "", `Name: ${data.name}`, `Business: ${data.businessName}`, `Reply email: ${data.email}`, `Phone / WhatsApp: ${data.phone}`, `Category: ${data.category}`, `Website type: ${data.websiteType}`, `Pages: ${data.pages.length ? data.pages.join(", ") : "To be discussed"}`, `Features: ${data.features.length ? data.features.join(", ") : "To be discussed"}`, `Budget: ${data.budget}`, `Preferred timing: ${data.timeline}`, `Existing website: ${data.existingWebsite || "None"}`, `Reference websites: ${data.references || "None"}`, `Preferred contact: ${data.contactMethod}`, "", "About the business:", data.description, "", "Additional requirements:", data.additionalDetails || "None"].join("\n")
    : [`Name: ${data.name}`, `Reply email: ${data.email}`, "", "Query:", data.message].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: data.email, subject, text }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Contact email provider rejected a message", { status: response.status });
      return NextResponse.json({ error: "We couldn’t send your message right now. Please try again or email us directly." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("Contact email provider request failed");
    return NextResponse.json({ error: "We couldn’t send your message right now. Please try again or email us directly." }, { status: 502 });
  }
}



