// Prices for signed copies sold directly by Family Fables.
// Zach: change these numbers to whatever you want to charge.
export const SIGNED_COPY_PRICE = 12; // one signed book, USD
export const BUNDLE_SIZE = 3;
export const BUNDLE_PRICE = 25; // any BUNDLE_SIZE signed books, USD
export const PICKUP_AREA = "Woodinville, WA";

export function priceSummary(): string {
  return `$${SIGNED_COPY_PRICE} each, or any ${BUNDLE_SIZE} for $${BUNDLE_PRICE}`;
}
