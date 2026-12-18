"use server";

import { redirect } from "next/navigation";
import { isPaymentReference, normaliseKenyanPhone } from "@/lib/checkout";
import { paymentsMode } from "@/lib/paystack";
import { createServiceClient } from "@/lib/supabase/service";

export type DemoPayState = { error?: string };

const METHODS = {
  mpesa: "demo_mpesa",
  airtel: "demo_airtel_money",
  card: "demo_card",
  apple_pay: "demo_apple_pay",
} as const;

/**
 * DEMO MODE ONLY (no Paystack key set). Pretends the payment succeeded and
 * then runs exactly the same database step a real Paystack payment uses:
 * the amount comes from the saved order, stock is locked and reduced once,
 * and a repeat does nothing. Refused as soon as a real Paystack key is set.
 */
export async function completeDemoPayment(_prev: DemoPayState, formData: FormData): Promise<DemoPayState> {
  if (paymentsMode() !== "demo") return { error: "Demo payments are switched off." };
  const reference = formData.get("reference");
  const method = String(formData.get("method") ?? "") as keyof typeof METHODS;
  if (!isPaymentReference(reference) || !(method in METHODS)) return { error: "Please reload the page and try again." };

  if (method === "mpesa" || method === "airtel") {
    if (!normaliseKenyanPhone(formData.get("phone"))) return { error: "Please enter a Kenyan mobile number." };
    if (!/^\d{4}$/.test(String(formData.get("pin") ?? ""))) return { error: "Enter any 4 digits as the demo PIN." };
  }
  if (method === "card") {
    const card = String(formData.get("card") ?? "").replace(/\s/g, "");
    // Only the published demo number is accepted, so nobody types a real card here.
    if (card !== "4084084084084081") return { error: "Please use the demo card number shown above. Never enter a real card here." };
    if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(String(formData.get("expiry") ?? ""))) return { error: "Expiry should look like 12/30." };
    if (!/^\d{3}$/.test(String(formData.get("cvv") ?? ""))) return { error: "CVV should be 3 digits." };
  }

  const supabase = createServiceClient();
  const { data: rows, error: readError } = await supabase.rpc("order_confirmation", { p_reference: reference });
  const order = (rows as { status: string; total_kes: number }[] | null)?.[0];
  if (readError || !order) return { error: "We couldn't find this order. Please start again from your bag." };

  if (order.status === "pending") {
    const { error } = await supabase.rpc("finalize_paystack_payment", {
      p_reference: reference,
      p_amount_subunit: order.total_kes * 100,
      p_currency: "KES",
      p_channel: METHODS[method],
      p_provider_id: "demo",
      p_paid_at: new Date().toISOString(),
      p_event: "demo.payment",
    });
    if (error) {
      console.error("demo finalize failed", error.code, error.message);
      return { error: "Sorry, something went wrong. Please try again." };
    }
  }
  redirect(`/order/${reference}`);
}
