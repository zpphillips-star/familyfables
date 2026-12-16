import type { Metadata } from "next";
import OrderForm from "@/components/OrderForm";
import { priceSummary, PICKUP_AREA } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Order Signed Books",
  description: `Order signed Family Fables picture books direct from the author. ${priceSummary()}. Porch pickup in ${PICKUP_AREA} or shipping.`,
  alternates: { canonical: "https://familyfables.org/order" },
};

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ book?: string }> }) {
  const { book } = await searchParams;
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "120px 20px 80px" }}>
      <h1
        style={{
          fontFamily: "var(--font-concert-one), 'Concert One', cursive",
          fontSize: 40,
          color: "#006e59",
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        Signed copies, straight from the author
      </h1>
      <p style={{ textAlign: "center", color: "#555", marginBottom: 32, lineHeight: 1.5 }}>
        {priceSummary()}. Porch pickup in {PICKUP_AREA}, or I can ship them to you (postage extra).
        Send your order and I&apos;ll email you to confirm the total and how to pay.
      </p>
      <OrderForm initialSlug={book} />
    </main>
  );
}
