import { isPaymentReference } from "@/lib/checkout";
import { isValidPaystackSignature, paystackSecretKey, verifyTransaction } from "@/lib/paystack";
import { createServiceClient } from "@/lib/supabase/service";

/**
 * Paystack calls this address when a payment succeeds
 * (set it in Paystack: Settings -> API Keys & Webhooks -> Test Webhook URL:
 * https://<your-site>/api/paystack/webhook).
 *
 * Safety checks, in order:
 *  1. The message must carry Paystack's signature, made with our secret key.
 *  2. We ask Paystack ourselves whether the payment really succeeded and for
 *     how much (so even a replayed or altered message can't fake a sale).
 *  3. The database then marks the order paid and lowers stock in one locked
 *     step, and ignores any repeat of the same payment.
 */
const MAX_BODY = 64 * 1024;

export async function POST(request: Request) {
  let secret: string;
  try {
    secret = paystackSecretKey();
  } catch (e) {
    console.error("webhook: payments not configured", e instanceof Error ? e.message : e);
    return new Response("not configured", { status: 503 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return new Response("too large", { status: 413 });
  if (!isValidPaystackSignature(raw, request.headers.get("x-paystack-signature"), secret)) {
    return new Response("bad signature", { status: 401 });
  }

  let event: { event?: unknown; data?: { reference?: unknown } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }

  // We only act on successful charges for orders made on this website.
  const reference = event.data?.reference;
  if (event.event !== "charge.success" || !isPaymentReference(reference)) {
    return new Response("ignored", { status: 200 });
  }

  const tx = await verifyTransaction(reference);
  if (!tx) return new Response("could not verify", { status: 502 }); // Paystack will retry
  if (tx.status !== "success") return new Response("not successful", { status: 200 });

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("finalize_paystack_payment", {
    p_reference: reference,
    p_amount_subunit: tx.amount,
    p_currency: tx.currency,
    p_channel: tx.channel,
    p_provider_id: tx.id,
    p_paid_at: tx.paidAt,
    p_event: "charge.success",
  });
  if (error) {
    console.error("webhook: finalize failed", error.code, error.message);
    return new Response("try again", { status: 500 }); // Paystack will retry
  }
  if (data !== "paid" && data !== "already_processed") {
    console.warn(`webhook: order ${reference} needs attention: ${data}`);
  }
  return new Response("ok", { status: 200 });
}
