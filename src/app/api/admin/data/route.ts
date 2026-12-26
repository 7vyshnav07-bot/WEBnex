import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  if (!await isAdminAuthenticated()) return NextResponse.json({ error: "Sign in to continue." }, { status: 401, headers: noStore });
  const resendKey = process.env.RESEND_API_KEY;
  const recipient = process.env.BUSINESS_EMAIL ?? process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "7vyshnav07@gmail.com";
  const vercelToken = process.env.VERCEL_ACCESS_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  if (!resendKey || !recipient || !vercelToken || !projectId) return NextResponse.json({ error: "Admin data is not fully configured. Add the Resend and Vercel Analytics credentials described in the setup guide." }, { status: 503, headers: noStore });

  const emailUrl = new URL("https://api.resend.com/emails"); emailUrl.searchParams.set("limit", "100");
  const analyticsUrl = new URL("https://api.vercel.com/v1/query/web-analytics/visits/aggregate");
  analyticsUrl.searchParams.set("projectId", projectId);
  if (process.env.VERCEL_TEAM_ID) analyticsUrl.searchParams.set("teamId", process.env.VERCEL_TEAM_ID);
  analyticsUrl.searchParams.set("since", new Date(Date.now() - 29 * 86400_000).toISOString().slice(0, 10));
  analyticsUrl.searchParams.set("until", new Date().toISOString().slice(0, 10));
  analyticsUrl.searchParams.set("by", "route"); analyticsUrl.searchParams.set("limit", "20");

  try {
    const [emailResponse, analyticsResponse] = await Promise.all([
      fetch(emailUrl, { headers: { Authorization: `Bearer ${resendKey}` }, cache: "no-store", signal: AbortSignal.timeout(8_000) }),
      fetch(analyticsUrl, { headers: { Authorization: `Bearer ${vercelToken}` }, cache: "no-store", signal: AbortSignal.timeout(8_000) }),
    ]);
    if (!emailResponse.ok || !analyticsResponse.ok) return NextResponse.json({ error: "A connected provider could not return admin data. Check the API credentials and project access." }, { status: 502, headers: noStore });
    const emails = await emailResponse.json() as { data?: { id: string; to: string[]; subject: string; created_at: string; last_event: string }[] };
    const analytics = await analyticsResponse.json() as { data?: { route?: string; pageviews?: number; visitors?: number }[] };
    const queries = (emails.data ?? []).filter((message) => message.to?.some((address) => address.toLowerCase() === recipient.toLowerCase()) && /website (contact query|project enquiry)/i.test(message.subject)).map(({ id, to, subject, created_at, last_event }) => ({ id, to, subject, created_at, last_event }));
    return NextResponse.json({ analytics: analytics.data ?? [], queries }, { headers: noStore });
  } catch { return NextResponse.json({ error: "Could not reach an admin data provider." }, { status: 502, headers: noStore }); }
}

export async function POST(request: NextRequest) {
  if (!await isAdminAuthenticated()) return NextResponse.json({ error: "Sign in to continue." }, { status: 401, headers: noStore });
  const { id } = await request.json().catch(() => ({ id: "" }));
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) return NextResponse.json({ error: "Invalid message." }, { status: 400, headers: noStore });
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "Email provider is not configured." }, { status: 503, headers: noStore });
  try {
    const response = await fetch(`https://api.resend.com/emails/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return NextResponse.json({ error: "Could not load this query." }, { status: 502, headers: noStore });
    const message = await response.json() as { to?: string[]; text?: string; html?: string; subject?: string; reply_to?: string[] };
    const recipient = process.env.BUSINESS_EMAIL ?? process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "7vyshnav07@gmail.com";
    if (!recipient || !message.to?.some((address) => address.toLowerCase() === recipient.toLowerCase())) return NextResponse.json({ error: "Message not found." }, { status: 404, headers: noStore });
    return NextResponse.json({ subject: message.subject, replyTo: message.reply_to?.[0] ?? "", text: message.text ?? "", html: message.html ?? "" }, { headers: noStore });
  } catch { return NextResponse.json({ error: "Could not load this query." }, { status: 502, headers: noStore }); }
}

