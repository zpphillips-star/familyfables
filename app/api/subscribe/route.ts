import { NextRequest, NextResponse } from "next/server";
import { insertRow, supabaseConfigured } from "@/lib/supabase-rest";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { firstName, email, source } = body as { firstName?: string; email?: string; source?: string };
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!EMAIL_RE.test(cleanEmail) || cleanEmail.length > 254) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  }
  if (!supabaseConfigured()) {
    console.error("[subscribe] Supabase is not configured; signup not saved.");
    return NextResponse.json({ ok: false, error: "Signups aren't open yet. Please try again soon." }, { status: 503 });
  }

  const saved = await insertRow("subscribers", {
    email: cleanEmail,
    first_name: firstName ? String(firstName).trim().slice(0, 80) : null,
    source: source ? String(source).slice(0, 40) : "website",
  });
  if (!saved) {
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
