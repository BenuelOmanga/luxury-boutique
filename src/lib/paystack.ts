import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { PaymentsNotConfigured } from "@/lib/supabase/service";

/**
 * Paystack (https://paystack.com) handles M-Pesa, Airtel Money, Visa,
 * Mastercard and Apple Pay on its own secure page, so card numbers and
 * M-Pesa PINs never touch this website.
 *
 * This prototype runs in TEST mode only: the secret key must start with
 * sk_test_. Live keys are refused unless PAYSTACK_ALLOW_LIVE is "true"
 * (only once a real, registered business takes the shop live).
 */
// A stand-in address is allowed only for local testing, never on the live site.
const API =
  process.env.NODE_ENV !== "production" && process.env.PAYSTACK_API_BASE_FOR_TESTS
    ? process.env.PAYSTACK_API_BASE_FOR_TESTS
    : "https://api.paystack.co";

/**
 * "paystack" once a Paystack secret key is set in Vercel.
 * Otherwise "demo": a built-in, clearly labelled pretend payment screen so
 * the portfolio prototype works without any payment account. Setting
 * DEMO_PAYMENTS=off switches the demo screen off completely.
 */
export function paymentsMode(): "paystack" | "demo" | "off" {
  if (process.env.PAYSTACK_SECRET_KEY) return "paystack";
  return process.env.DEMO_PAYMENTS === "off" ? "off" : "demo";
}

export function paystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new PaymentsNotConfigured("PAYSTACK_SECRET_KEY");
  const live = key.startsWith("sk_live_");
  if (!key.startsWith("sk_test_") && !live) throw new PaymentsNotConfigured("a valid PAYSTACK_SECRET_KEY");
  if (live && process.env.PAYSTACK_ALLOW_LIVE !== "true") {
    throw new PaymentsNotConfigured("PAYSTACK_ALLOW_LIVE (live keys are switched off for this prototype)");
  }
  return key;
}

/** Checks the x-paystack-signature header: HMAC-SHA512 of the raw body. */
export function isValidPaystackSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret).update(rawBody, "utf8").digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

type InitResult = { authorizationUrl: string };

export async function initializeTransaction(args: {
  email: string;
  amountKes: number;
  reference: string;
  callbackUrl: string;
  orderNumber: string;
  phone: string;
}): Promise<InitResult> {
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${paystackSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: args.email,
      amount: String(args.amountKes * 100), // Paystack counts in cents
      currency: "KES",
      reference: args.reference,
      callback_url: args.callbackUrl,
      metadata: {
        order_number: args.orderNumber,
        // Paystack pre-fills the M-Pesa / Airtel number with this.
        phone: args.phone,
        cancel_action: args.callbackUrl,
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = (await res.json().catch(() => null)) as
    | { status?: boolean; message?: string; data?: { authorization_url?: string } }
    | null;
  const url = body?.data?.authorization_url;
  if (!res.ok || !body?.status || !url || !url.startsWith("https://")) {
    throw new Error(`Paystack initialize failed (${res.status}): ${body?.message ?? "no message"}`);
  }
  return { authorizationUrl: url };
}

export type VerifiedTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  channel: string;
  id: string;
  paidAt: string | null;
};

/** Asks Paystack directly what happened to a payment (never trusts the browser). */
export async function verifyTransaction(reference: string): Promise<VerifiedTransaction | null> {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${paystackSecretKey()}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) return null;
  const body = (await res.json().catch(() => null)) as {
    status?: boolean;
    data?: {
      status?: string; reference?: string; amount?: number; currency?: string;
      channel?: string; id?: number | string; paid_at?: string | null;
    };
  } | null;
  const d = body?.data;
  if (!body?.status || !d || typeof d.amount !== "number" || d.reference !== reference) return null;
  return {
    status: String(d.status ?? ""),
    reference: d.reference,
    amount: d.amount,
    currency: String(d.currency ?? ""),
    channel: String(d.channel ?? ""),
    id: String(d.id ?? ""),
    paidAt: d.paid_at ?? null,
  };
}
