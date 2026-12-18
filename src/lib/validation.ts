import { isDepartment, type Department } from "./catalog";
import type { ProductStatus } from "./types";

export type ProductInput = {
  id: string;
  name: string;
  brand: string;
  description: string;
  priceKes: number;
  status: ProductStatus;
  department: Department;
  category: string;
  /**
   * Stock CHANGES, not totals: for a size that already exists, delta is
   * added to whatever is in stock when the owner saves (+3 bought in,
   * -1 damaged). For a brand-new size, delta is the starting stock.
   */
  sizes: { label: string; delta: number }[];
  images: string[];
};

export type ValidationResult =
  | { ok: true; value: ProductInput }
  | { ok: false; errors: string[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const IMAGE_FILE = /^[0-9a-f-]{36}\.(webp|jpg|jpeg|png)$/;
const DEMO_IMAGE = /^demo\/[a-z0-9-]{1,140}\.jpg$/;

export const LIMITS = {
  name: 120,
  brand: 80,
  description: 4000,
  sizeLabel: 30,
  maxSizes: 30,
  maxImages: 10,
  maxStock: 100000,
  maxPrice: 100_000_000,
  category: 40,
};

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function wholeNumber(v: unknown): number | null {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isInteger(n) ? n : null;
}

export function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

/**
 * Checks everything the owner typed before it reaches the database.
 * Messages are in plain English because the owner reads them.
 * The database has the same rules, so this is a friendly first line only.
 */
export function validateProductInput(raw: unknown): ValidationResult {
  const errors: string[] = [];
  const r = (raw ?? {}) as Record<string, unknown>;

  const id = r.id;
  if (!isUuid(id)) errors.push("Something went wrong. Please reload the page and try again.");

  const name = text(r.name);
  if (!name) errors.push("Please enter the product name.");
  else if (name.length > LIMITS.name) errors.push(`The name is too long (max ${LIMITS.name} letters).`);

  const brand = text(r.brand);
  if (!brand) errors.push("Please enter the brand.");
  else if (brand.length > LIMITS.brand) errors.push(`The brand is too long (max ${LIMITS.brand} letters).`);

  const description = text(r.description);
  if (description.length > LIMITS.description)
    errors.push(`The description is too long (max ${LIMITS.description} letters).`);

  const priceKes = wholeNumber(r.priceKes);
  if (priceKes === null || priceKes < 1 || priceKes > LIMITS.maxPrice)
    errors.push("Please enter a price in shillings, as a whole number (for example 18500).");

  const status: ProductStatus = r.status === "hidden" ? "hidden" : "active";

  const department: Department = isDepartment(r.department) ? r.department : "women";
  const category = text(r.category);
  if (!category) errors.push("Please choose a category.");
  else if (category.length > LIMITS.category) errors.push(`The category is too long (max ${LIMITS.category} letters).`);

  const sizes: { label: string; delta: number }[] = [];
  const rawSizes = Array.isArray(r.sizes) ? r.sizes : [];
  const seen = new Set<string>();
  if (rawSizes.length === 0) errors.push("Please add at least one size (use \"One Size\" if it has none).");
  if (rawSizes.length > LIMITS.maxSizes) errors.push(`Too many sizes (max ${LIMITS.maxSizes}).`);
  for (const s of rawSizes.slice(0, LIMITS.maxSizes)) {
    const row = (s ?? {}) as Record<string, unknown>;
    const label = text(row.label);
    const delta = wholeNumber(row.delta);
    const isNew = row.isNew === true;
    if (!label) {
      errors.push("Every size needs a name, like \"M\" or \"10\".");
      continue;
    }
    if (label.length > LIMITS.sizeLabel) {
      errors.push(`Size "${label.slice(0, 20)}…" is too long.`);
      continue;
    }
    const key = label.toLowerCase();
    if (seen.has(key)) {
      errors.push(`Size "${label}" is listed twice.`);
      continue;
    }
    seen.add(key);
    if (isNew && (delta === null || delta < 0 || delta > LIMITS.maxStock)) {
      errors.push(`Please enter how many pieces of size "${label}" you have (0 or more).`);
      continue;
    }
    if (delta === null || Math.abs(delta) > LIMITS.maxStock) {
      errors.push(`Please enter a whole number of pieces to add or remove for size "${label}".`);
      continue;
    }
    sizes.push({ label, delta });
  }

  const images: string[] = [];
  const rawImages = Array.isArray(r.images) ? r.images : [];
  if (rawImages.length > LIMITS.maxImages) errors.push(`Too many photos (max ${LIMITS.maxImages}).`);
  for (const p of rawImages.slice(0, LIMITS.maxImages)) {
    if (typeof p === "string" && DEMO_IMAGE.test(p)) {
      if (!images.includes(p)) images.push(p);
      continue;
    }
    const [folder, file, extra] = typeof p === "string" ? p.split("/") : [];
    if (folder !== id || !file || extra !== undefined || !IMAGE_FILE.test(file)) {
      errors.push("One of the photos could not be saved. Please remove it and add it again.");
      break;
    }
    if (!images.includes(p as string)) images.push(p as string);
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      id: id as string,
      name,
      brand,
      description,
      priceKes: priceKes as number,
      status,
      department,
      category,
      sizes,
      images,
    },
  };
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function normaliseEmail(v: unknown): string | null {
  const email = text(v).toLowerCase();
  if (!email || email.length > 254 || !EMAIL.test(email)) return null;
  return email;
}
