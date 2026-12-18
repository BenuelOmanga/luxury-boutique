import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ requireAdmin: vi.fn() }));
const { change, periodRange, startOfTodayNairobi } = await import("@/lib/reports");

describe("report periods", () => {
  it("finds Nairobi midnight (UTC+3)", () => {
    // 18 Dec 2026, 22:30 UTC is already 19 Dec 01:30 in Nairobi.
    const start = startOfTodayNairobi(new Date("2026-12-18T22:30:00Z"));
    expect(start.toISOString()).toBe("2026-12-18T21:00:00.000Z");
  });

  it("makes 7 days that end now, and an equal previous period", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    const r = periodRange("7d", now);
    expect(r.from.toISOString()).toBe("2026-12-11T21:00:00.000Z");
    expect(r.to.getTime() - r.from.getTime()).toBe(r.prevTo.getTime() - r.prevFrom.getTime());
    expect(r.prevTo).toEqual(r.from);
  });

  it("computes percentage change safely", () => {
    expect(change(120, 100)).toBe(20);
    expect(change(0, 0)).toBe(0);
    expect(change(50, 0)).toBeNull();
  });
});
