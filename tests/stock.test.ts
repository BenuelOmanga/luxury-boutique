import { describe, expect, it } from "vitest";
import { stockBadge, totalStock } from "@/lib/stock";

describe("stockBadge", () => {
  it.each([6, 7, 10, 250])("%i pieces shows In Stock", (n) => {
    expect(stockBadge(n)).toEqual({ label: "In Stock", tone: "in", canBuy: true });
  });

  it.each([5, 4, 3, 2, 1])("%i pieces shows the urgency badge", (n) => {
    expect(stockBadge(n)).toEqual({ label: `${n} Remaining`, tone: "low", canBuy: true });
  });

  it("0 pieces is Out of Stock and cannot be bought", () => {
    expect(stockBadge(0)).toEqual({ label: "Out of Stock", tone: "out", canBuy: false });
  });

  it("treats bad numbers as out of stock", () => {
    expect(stockBadge(-3).canBuy).toBe(false);
    expect(stockBadge(Number.NaN).canBuy).toBe(false);
  });

  it("adds up stock across sizes", () => {
    expect(totalStock([{ stock: 3 }, { stock: 0 }, { stock: 4 }])).toBe(7);
  });
});
