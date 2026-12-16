import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { selectRows, supabaseConfigured } from "@/lib/supabase-rest";

// The dashboard password lives in the DASHBOARD_PASSWORD env var in Vercel,
// not in the code (this repo is public).
function passwordMatches(given: string): boolean {
  const expected = process.env.DASHBOARD_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (!password || !passwordMatches(String(password))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: true, orders: [], subscriberCount: null, configured: false });
  }
  const [orders, subs] = await Promise.all([
    selectRows("orders", "select=*&order=created_at.desc&limit=50"),
    selectRows<{ id: number }>("subscribers", "select=id&limit=100000"),
  ]);
  return NextResponse.json({ ok: true, orders, subscriberCount: subs.length, configured: true });
}
