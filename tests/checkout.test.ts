import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const { cleanBagItems, isPaymentReference, newPaymentReference, normaliseKenyanPhone, validateCheckout } =
  await import("@/lib/checkout");
const { isValidPaystackSignature, paystackSecretKey } = await import("@/lib/paystack");

const pid = "3f1c2a8e-7b6d-4c5e-9a10-1b2c3d4e5f60";

describe("normaliseKenyanPhone", () => {
  it("accepts the usual ways Kenyans write numbers", () => {
    for (const v of ["0712 345 678", "712345678", "254712345678", "+254 712-345-678", "0110 123 456"]) {
      expect(normaliseKenyanPhone(v)).toMatch(/^\+254[17]\d{8}$/);
    }
    expect(normaliseKenyanPhone("0712345678")).toBe("+254712345678");
  });
  it("rejects anything else", () => {
    for (const v of ["", "12345", "0812345678", "+255712345678", "07123456789", "abc"]) {
      expect(normaliseKenyanPhone(v)).toBeNull();
    }
  });
});

describe("cleanBagItems", () => {
  it("drops junk, merges repeats and caps quantities", () => {
    const items = cleanBagItems([
      { productId: pid, size: "M", quantity: 2 },
      { productId: pid, size: "M", quantity: 9 },
      { productId: "not-a-uuid", size: "M", quantity: 1 },
      { productId: pid, size: "", quantity: 1 },
      { productId: pid, size: "L", quantity: 0 },
      { productId: pid, size: "S", quantity: 1.5 },
    ]);
    expect(items).toEqual([{ productId: pid, size: "M", quantity: 10 }]);
    expect(cleanBagItems("nope")).toEqual([]);
  });
});

describe("validateCheckout", () => {
  const good = {
    name: " Wanjiku  Kamau ", email: "W@Example.com", phone: "0712345678", deliveryMethod: "delivery",
    address: "Riverside Drive, Westlands", consent: "on", items: [{ productId: pid, size: "M", quantity: 1 }],
  };
  it("accepts and tidies good details", () => {
    const r = validateCheckout(good);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.name).toBe("Wanjiku Kamau");
      expect(r.value.email).toBe("w@example.com");
      expect(r.value.phone).toBe("+254712345678");
    }
  });
  it("needs an address for delivery but not for pickup", () => {
    expect(validateCheckout({ ...good, address: "" }).ok).toBe(false);
    const pickup = validateCheckout({ ...good, address: "", deliveryMethod: "pickup" });
    expect(pickup.ok && pickup.value.address).toBe("");
  });
  it("requires privacy consent and a non-empty bag", () => {
    const r = validateCheckout({ ...good, consent: null, items: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["consent", "items"]);
  });
});

describe("payment references", () => {
  it("are random and match the database format", () => {
    const a = newPaymentReference();
    expect(isPaymentReference(a)).toBe(true);
    expect(a).not.toBe(newPaymentReference());
    expect(isPaymentReference("rl_../../x")).toBe(false);
  });
});

describe("Paystack webhook signature", () => {
  const secret = "sk_test_abc";
  const body = JSON.stringify({ event: "charge.success", data: { reference: "rl_x" } });
  const sig = createHmac("sha512", secret).update(body).digest("hex");
  it("accepts Paystack's signature and rejects tampering", () => {
    expect(isValidPaystackSignature(body, sig, secret)).toBe(true);
    expect(isValidPaystackSignature(body + " ", sig, secret)).toBe(false);
    expect(isValidPaystackSignature(body, sig, "sk_test_other")).toBe(false);
    expect(isValidPaystackSignature(body, null, secret)).toBe(false);
    expect(isValidPaystackSignature(body, "zz", secret)).toBe(false);
  });
});

describe("paystackSecretKey", () => {
  it("only allows test keys unless live mode is switched on deliberately", () => {
    vi.stubEnv("PAYSTACK_SECRET_KEY", "sk_test_123");
    expect(paystackSecretKey()).toBe("sk_test_123");
    vi.stubEnv("PAYSTACK_SECRET_KEY", "sk_live_123");
    expect(() => paystackSecretKey()).toThrow();
    vi.stubEnv("PAYSTACK_ALLOW_LIVE", "true");
    expect(paystackSecretKey()).toBe("sk_live_123");
    vi.stubEnv("PAYSTACK_SECRET_KEY", "pk_test_123");
    expect(() => paystackSecretKey()).toThrow();
    vi.unstubAllEnvs();
  });
});
