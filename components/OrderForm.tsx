"use client";

import { useState } from "react";
import { books, AMAZON_STORE_URL } from "@/lib/books";

const field: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "2px solid #a8e8dc",
  fontSize: 16,
  color: "#1f2937",
  background: "#fff",
};
const label: React.CSSProperties = { display: "block", fontWeight: 700, marginBottom: 6, color: "#006e59" };

export default function OrderForm({ initialSlug }: { initialSlug?: string }) {
  const [qty, setQty] = useState<Record<string, number>>(() =>
    initialSlug && books.some((b) => b.slug === initialSlug) ? { [initialSlug]: 1 } : {}
  );
  const [delivery, setDelivery] = useState<"pickup" | "ship">("pickup");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const setBookQty = (slug: string, n: number) => setQty((q) => ({ ...q, [slug]: Math.max(0, Math.min(20, n)) }));
  const total = Object.values(qty).reduce((a, b) => a + b, 0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    const res = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fd.get("name"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        signTo: fd.get("signTo"),
        delivery,
        shipAddress: fd.get("shipAddress"),
        notes: fd.get("notes"),
        items: Object.entries(qty).map(([slug, n]) => ({ slug, qty: n })),
      }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && data.ok) {
      setStatus("sent");
    } else {
      setStatus("error");
      setError(data.error || "Something went wrong. Please try again.");
    }
  }

  if (status === "sent") {
    return (
      <div style={{ textAlign: "center", padding: 32, borderRadius: 20, background: "#e6f7f3" }}>
        <p style={{ fontSize: 22, fontWeight: 800, color: "#006e59" }}>Thanks! Your order is in.</p>
        <p style={{ color: "#555", marginTop: 8 }}>I&apos;ll email you soon to confirm the total and how to pay.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <fieldset style={{ border: "none", padding: 0 }}>
        <legend style={label}>Pick your books</legend>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {books.map((b) => (
            <div
              key={b.slug}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "8px 12px", borderRadius: 12, background: qty[b.slug] ? "#fff4e5" : "#f8fafc" }}
            >
              <span style={{ fontWeight: 600 }}>
                {b.title} <span style={{ color: "#888", fontWeight: 400, fontSize: 14 }}>({b.ageRange})</span>
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button type="button" aria-label={`One less ${b.title}`} onClick={() => setBookQty(b.slug, (qty[b.slug] || 0) - 1)} style={{ width: 32, height: 32, borderRadius: 16, border: "2px solid #a8e8dc", background: "#fff" }}>−</button>
                <span style={{ minWidth: 20, textAlign: "center" }}>{qty[b.slug] || 0}</span>
                <button type="button" aria-label={`One more ${b.title}`} onClick={() => setBookQty(b.slug, (qty[b.slug] || 0) + 1)} style={{ width: 32, height: 32, borderRadius: 16, border: "2px solid #a8e8dc", background: "#fff" }}>+</button>
              </span>
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <label style={label} htmlFor="signTo">Sign them to (kids&apos; names)</label>
        <input id="signTo" name="signTo" style={field} placeholder="e.g. Maya and Leo" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div>
          <label style={label} htmlFor="name">Your name</label>
          <input id="name" name="name" required style={field} autoComplete="name" />
        </div>
        <div>
          <label style={label} htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required style={field} autoComplete="email" />
        </div>
        <div>
          <label style={label} htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" style={field} autoComplete="tel" />
        </div>
      </div>

      <fieldset style={{ border: "none", padding: 0 }}>
        <legend style={label}>Pickup or shipping?</legend>
        <label style={{ marginRight: 20 }}>
          <input type="radio" name="delivery" checked={delivery === "pickup"} onChange={() => setDelivery("pickup")} /> Porch pickup
        </label>
        <label>
          <input type="radio" name="delivery" checked={delivery === "ship"} onChange={() => setDelivery("ship")} /> Ship to me
        </label>
      </fieldset>

      {delivery === "ship" && (
        <div>
          <label style={label} htmlFor="shipAddress">Shipping address</label>
          <textarea id="shipAddress" name="shipAddress" required rows={3} style={field} autoComplete="street-address" />
        </div>
      )}

      <div>
        <label style={label} htmlFor="notes">Anything else?</label>
        <textarea id="notes" name="notes" rows={2} style={field} />
      </div>

      {status === "error" && <p style={{ color: "#c0392b", fontWeight: 600 }}>{error}</p>}

      <button
        type="submit"
        disabled={total === 0 || status === "sending"}
        style={{ padding: "16px 32px", borderRadius: 50, border: "none", background: total === 0 ? "#ccc" : "#F7941D", color: "#fff", fontWeight: 900, fontSize: 18, cursor: total === 0 ? "not-allowed" : "pointer" }}
      >
        {status === "sending" ? "Sending…" : total === 0 ? "Pick a book to order" : `Send my order (${total} book${total === 1 ? "" : "s"})`}
      </button>

      <p style={{ textAlign: "center", color: "#888", fontSize: 14 }}>
        Prefer Amazon? <a href={AMAZON_STORE_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#006e59", fontWeight: 700 }}>Shop the full collection there</a>.
      </p>
    </form>
  );
}
