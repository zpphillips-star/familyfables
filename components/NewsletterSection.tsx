"use client";

import { useState } from "react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSending(true);
    setError("");
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "homepage" }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setSending(false);
    if (res?.ok && data.ok) {
      setSubmitted(true);
    } else {
      setError(data.error || "Something went wrong. Please try again.");
    }
  };

  return (
    <section className="py-20 px-4" style={{ backgroundColor: "#007d68" }}>
      <div className="max-w-2xl mx-auto text-center">
        <h2
          className="text-3xl sm:text-4xl font-bold mb-3"
          style={{
            fontFamily: "var(--font-concert-one), 'Concert One', cursive",
            color: "#ffffff",
          }}
        >
          Get in on the silliness
        </h2>
        <p className="text-base mb-8" style={{ color: "rgba(255,255,255,0.85)" }}>
          Free coloring pages, new book news and the occasional signed-book sale. Only a few emails a year.
        </p>

        {submitted ? (
          <div
            className="rounded-2xl p-8 text-center"
            style={{ backgroundColor: "#007d68", color: "white" }}
          >
            <p className="font-bold text-lg">You&apos;re in the family now!</p>
            <p className="text-sm mt-1 opacity-80">
              Watch your inbox for coloring pages and news.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="flex-1 px-5 py-3.5 rounded-xl text-base outline-none border-2 focus:border-teal-400 transition-colors"
              style={{
                borderColor: "#a8e8dc",
                color: "#006e59",
                backgroundColor: "white",
              }}
            />
            <button
              type="submit"
              className="btn-shine px-7 py-3.5 rounded-xl font-bold text-white transition-all hover:opacity-90 hover:shadow-lg whitespace-nowrap"
              style={{ backgroundColor: "#F7941D", boxShadow: "0 4px 14px rgba(247,148,29,0.4)" }}
            >
              {sending ? "Sending…" : "Count me in"}
            </button>
          </form>
        )}
        {error && (
          <p className="text-sm mt-3 font-semibold" style={{ color: "#ffe0b2" }}>
            {error}
          </p>
        )}

        <p className="text-xs mt-4" style={{ color: "rgba(255,255,255,0.6)" }}>
          No spam. Just wholesome chaos. Unsubscribe anytime (we&apos;ll understand).
        </p>
      </div>
    </section>
  );
}
