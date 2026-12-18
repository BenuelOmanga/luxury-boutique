export type StockTone = "in" | "low" | "out";

export type StockBadge = {
  label: string;
  tone: StockTone;
  canBuy: boolean;
};

/** Stock at or below this number shows an urgency badge ("N Remaining"). */
export const LOW_STOCK_THRESHOLD = 5;

/**
 * The shopper-facing stock label.
 *   6 or more -> "In Stock"
 *   5 to 1    -> "5 Remaining" ... "1 Remaining"
 *   0         -> "Out of Stock" (Buy Now is disabled)
 */
export function stockBadge(quantity: number): StockBadge {
  const qty = Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0;
  if (qty === 0) return { label: "Out of Stock", tone: "out", canBuy: false };
  if (qty <= LOW_STOCK_THRESHOLD) {
    return { label: `${qty} Remaining`, tone: "low", canBuy: true };
  }
  return { label: "In Stock", tone: "in", canBuy: true };
}

export function totalStock(sizes: { stock: number }[]): number {
  return sizes.reduce((sum, s) => sum + Math.max(0, s.stock), 0);
}
