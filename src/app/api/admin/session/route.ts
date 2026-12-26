import { NextRequest, NextResponse } from "next/server";
import { clearAdminSession, isAdminAuthenticated, setAdminSession, validAdminPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() { return NextResponse.json({ authenticated: await isAdminAuthenticated() }, { headers: { "Cache-Control": "no-store" } }); }

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  let body: { password?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Enter the admin password." }, { status: 400 }); }
  if (typeof body.password !== "string" || body.password.length > 200 || !validAdminPassword(body.password)) return NextResponse.json({ error: "Incorrect password or admin access is not configured." }, { status: 401 });
  await setAdminSession();
  return NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE() { await clearAdminSession(); return NextResponse.json({ authenticated: false }); }
