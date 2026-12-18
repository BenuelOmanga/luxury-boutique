import { isUuid, normaliseEmail } from "./validation";

/** One line in the shopping bag, as stored in the shopper's browser. */
export type BagItem = { productId: string; size: string; quantity: number };

export const BAG_LIMITS = { maxLines: 20, maxQuantity: 10 };

/** Keeps only well-formed bag lines (the bag lives in the browser, so never trust it). */
export function cleanBagItems(raw: unknown): BagItem[] {
  if (!Array.isArray(raw)) return [];
  const out: BagItem[] = [];
  for (const r of raw.slice(0, 50)) {
    const row = (r ?? {}) as Record<string, unknown>;
    const size = typeof row.size === "string" ? row.size.trim() : "";
    const quantity = Number(row.quantity);
    if (!isUuid(row.productId) || !size || size.length > 30) continue;
    if (!Number.isInteger(quantity) || quantity < 1) continue;
    const existing = out.find((i) => i.productId === row.productId && i.size === size);
    if (existing) existing.quantity = Math.min(BAG_LIMITS.maxQuantity, existing.quantity + quantity);
    else if (out.length < BAG_LIMITS.maxLines)
      out.push({ productId: row.productId as string, size, quantity: Math.min(BAG_LIMITS.maxQuantity, quantity) });
  }
  return out;
}

/**
 * Kenyan mobile numbers in any common form -> +2547XXXXXXXX / +2541XXXXXXXX.
 * Accepts 0712 345 678, 712345678, 254712345678, +254 712 345 678.
 */
export function normaliseKenyanPhone(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const digits = v.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  if (!/^\d+$/.test(digits)) return null;
  let local: string;
  if (digits.startsWith("254") && digits.length === 12) local = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 10) local = digits.slice(1);
  else if (digits.length === 9) local = digits;
  else return null;
  if (!/^[17]\d{8}$/.test(local)) return null;
  return `+254${local}`;
}

export type CheckoutDetails = {
  name: string;
  email: string;
  phone: string;
  deliveryMethod: "delivery" | "pickup";
  address: string;
  items: BagItem[];
};

export type CheckoutValidation =
  | { ok: true; value: CheckoutDetails }
  | { ok: false; errors: Record<string, string> };

/** Checks what the shopper typed at checkout. Messages are for shoppers. */
export function validateCheckout(input: {
  name: unknown; email: unknown; phone: unknown; deliveryMethod: unknown;
  address: unknown; consent: unknown; items: unknown;
}): CheckoutValidation {
  const errors: Record<string, string> = {};
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2) errors.name = "Please enter your full name.";
  else if (name.length > 120) errors.name = "Please shorten your name (max 120 letters).";

  const email = normaliseEmail(input.email);
  if (!email) errors.email = "Please enter a valid email address for your receipt.";

  const phone = normaliseKenyanPhone(input.phone);
  if (!phone) errors.phone = "Please enter a Kenyan mobile number, for example 0712 345 678.";

  const deliveryMethod = input.deliveryMethod === "pickup" ? "pickup" : "delivery";
  const address = typeof input.address === "string" ? input.address.trim() : "";
  if (deliveryMethod === "delivery" && address.length < 5)
    errors.address = "Please enter where we should deliver (area, street, building).";
  else if (address.length > 500) errors.address = "Please shorten the address (max 500 letters).";

  if (input.consent !== true && input.consent !== "on")
    errors.consent = "Please confirm you have read the Privacy Notice.";

  const items = cleanBagItems(input.items);
  if (items.length === 0) errors.items = "Your bag is empty.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      name, email: email!, phone: phone!, deliveryMethod,
      address: deliveryMethod === "delivery" ? address : "", items,
    },
  };
}

/** Random, unguessable payment reference, e.g. rl_k3j9... (also the receipt link). */
export function newPaymentReference(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return "rl_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function isPaymentReference(v: unknown): v is string {
  return typeof v === "string" && /^rl_[a-z0-9]{24,40}$/.test(v);
}
