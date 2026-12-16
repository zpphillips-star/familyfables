import { NextRequest, NextResponse } from "next/server";
import { books } from "@/lib/books";
import { insertRow, supabaseConfigured } from "@/lib/supabase-rest";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, n: number) => (v == null ? null : String(v).trim().slice(0, n) || null);

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  const name = clip(body.name, 120);
  const email = String(body.email || "").trim().toLowerCase();
  const delivery = body.delivery === "ship" ? "ship" : "pickup";
  const shipAddress = clip(body.shipAddress, 400);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  const items = rawItems
    .map((it) => {
      const slug = String((it as { slug?: string }).slug || "");
      const qty = Math.min(20, Math.max(0, Math.floor(Number((it as { qty?: number }).qty) || 0)));
      const book = books.find((b) => b.slug === slug);
      return book && qty > 0 ? { slug, title: book.title, qty } : null;
    })
    .filter(Boolean);

  if (!name) return NextResponse.json({ ok: false, error: "Please add your name." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  if (items.length === 0) return NextResponse.json({ ok: false, error: "Please pick at least one book." }, { status: 400 });
  if (delivery === "ship" && !shipAddress) {
    return NextResponse.json({ ok: false, error: "Please add a shipping address." }, { status: 400 });
  }
  if (!supabaseConfigured()) {
    console.error("[order] Supabase is not configured; order not saved.");
    return NextResponse.json({ ok: false, error: "Ordering isn't open yet. Please try again soon." }, { status: 503 });
  }

  const saved = await insertRow("orders", {
    name,
    email,
    phone: clip(body.phone, 40),
    items,
    sign_to: clip(body.signTo, 300),
    delivery,
    ship_address: delivery === "ship" ? shipAddress : null,
    notes: clip(body.notes, 1000),
  });
  if (!saved) {
    return NextResponse.json({ ok: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
