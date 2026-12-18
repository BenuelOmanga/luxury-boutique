import { describe, expect, it } from "vitest";
import { normaliseEmail, validateProductInput } from "@/lib/validation";
import { formatKES } from "@/lib/format";
import { slugify } from "@/lib/slug";

const id = "3f1c2a8e-7b6d-4c5e-9a10-1b2c3d4e5f60";
const photo = `${id}/0b9a8c7d-6e5f-4a3b-8c2d-1e0f9a8b7c6d.webp`;

const good = {
  id,
  name: " Silk Evening Gown ",
  brand: "Valentino",
  description: "Floor-length silk.",
  priceKes: "185000",
  status: "active",
  department: "women",
  category: "Evening Gowns",
  sizes: [
    { label: "8", delta: "3", isNew: true },
    { label: "10", delta: -2 },
  ],
  images: [photo],
};

describe("validateProductInput", () => {
  it("accepts a complete product and tidies it", () => {
    const r = validateProductInput(good);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.name).toBe("Silk Evening Gown");
      expect(r.value.priceKes).toBe(185000);
      expect(r.value.sizes).toEqual([
        { label: "8", delta: 3 },
        { label: "10", delta: -2 },
      ]);
    }
  });

  it("rejects missing name, bad price and no sizes", () => {
    const r = validateProductInput({ ...good, name: "", priceKes: "12.5", sizes: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toHaveLength(3);
  });

  it("rejects a new size starting below zero, and duplicate sizes", () => {
    const negativeNew = validateProductInput({ ...good, sizes: [{ label: "M", delta: -1, isNew: true }] });
    expect(negativeNew.ok).toBe(false);
    const dup = validateProductInput({
      ...good,
      sizes: [
        { label: "S", delta: 1 },
        { label: "s", delta: 2 },
      ],
    });
    expect(dup.ok).toBe(false);
  });

  it("allows removing pieces from an existing size", () => {
    const r = validateProductInput({ ...good, sizes: [{ label: "M", delta: "-2" }] });
    expect(r.ok && r.value.sizes[0]).toEqual({ label: "M", delta: -2 });
  });

  it("rejects photos from another product's folder or with odd paths", () => {
    for (const bad of [
      `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/0b9a8c7d-6e5f-4a3b-8c2d-1e0f9a8b7c6d.webp`,
      `${id}/../secret.webp`,
      `${id}/0b9a8c7d-6e5f-4a3b-8c2d-1e0f9a8b7c6d.svg`,
    ]) {
      expect(validateProductInput({ ...good, images: [bad] }).ok).toBe(false);
    }
  });

  it("rejects a bad id", () => {
    expect(validateProductInput({ ...good, id: "1; drop table" }).ok).toBe(false);
  });
});

describe("helpers", () => {
  it("formats shillings", () => {
    expect(formatKES(185000)).toBe("KSh 185,000");
  });

  it("makes clean web addresses", () => {
    expect(slugify("Valentino Silk Gown — Rosé!")).toBe("valentino-silk-gown-rose");
  });

  it("checks emails", () => {
    expect(normaliseEmail(" Jane@Example.com ")).toBe("jane@example.com");
    expect(normaliseEmail("not-an-email")).toBeNull();
  });
});

describe("demo photos and categories", () => {
  it("accepts built-in demo photos", () => {
    expect(validateProductInput({ ...good, images: ["demo/silk-gown-1.jpg"] }).ok).toBe(true);
  });
  it("requires a category", () => {
    expect(validateProductInput({ ...good, category: " " }).ok).toBe(false);
  });
  it("defaults unknown departments to women", () => {
    const r = validateProductInput({ ...good, department: "kids" });
    expect(r.ok && r.value.department).toBe("women");
  });
});
