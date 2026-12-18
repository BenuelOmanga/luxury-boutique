import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClearBagOnce } from "@/components/checkout/OrderStatusHelpers";
import { AutoRefresh } from "@/components/dashboard/AutoRefresh";
import { isPaymentReference } from "@/lib/checkout";
import { formatKES } from "@/lib/format";
import { site } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

type Confirmation = {
  order_number: string;
  status: "pending" | "paid" | "needs_refund" | "cancelled" | "refunded";
  total_kes: number;
  delivery_method: "delivery" | "pickup" | null;
  created_at: string;
  paid_at: string | null;
  items: { name: string; brand: string; size: string; quantity: number; unit_price_kes: number }[];
};

export default function OrderPage({ params }: PageProps<"/order/[reference]">) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 sm:px-8">
      <Suspense fallback={<p className="py-20 text-center text-stone">Loading your order…</p>}>
        <OrderContent params={params} />
      </Suspense>
    </div>
  );
}

/*
 * The link to this page contains a long random code that only the shopper
 * (and Paystack) knows. It shows the order, never the shopper's contact
 * details. The payment status comes only from our database, which is
 * updated by Paystack's verified webhook.
 */
async function OrderContent({ params }: { params: PageProps<"/order/[reference]">["params"] }) {
  await connection();
  const { reference } = await params;
  if (!isPaymentReference(reference)) notFound();

  let order: Confirmation | undefined;
  try {
    const { data, error } = await createServiceClient().rpc("order_confirmation", { p_reference: reference });
    if (error) throw error;
    order = (data as Confirmation[])[0];
  } catch (e) {
    console.error("order page failed", e instanceof Error ? e.message : e);
    return <p className="py-20 text-center text-wine">Sorry, we couldn&apos;t load your order. Please refresh the page.</p>;
  }
  if (!order) notFound();

  const recent = startedWithin(order.created_at, 30);

  return (
    <div>
      {order.status === "paid" && (
        <>
          <ClearBagOnce />
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Payment received</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">Thank you, your order is confirmed</h1>
          <p className="mt-4 text-stone">
            {order.delivery_method === "pickup"
              ? "We'll message you when it's ready to collect from the boutique."
              : "We'll call or message you to arrange delivery."}
          </p>
        </>
      )}
      {order.status === "pending" && (
        <>
          {recent && <AutoRefresh seconds={4} />}
          <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Waiting for payment</p>
          <h1 className="mt-3 font-display text-4xl">Confirming your payment…</h1>
          <p className="mt-4 text-stone">
            If you paid with M-Pesa or Airtel Money, approve the prompt on your phone. This page updates by itself
            once Paystack confirms the payment.
          </p>
          <p className="mt-2 text-sm text-stone">
            Closed the payment window without paying? Your bag is still saved:{" "}
            <Link href="/bag" className="text-ink underline underline-offset-4">return to your bag</Link>.
          </p>
        </>
      )}
      {(order.status === "needs_refund" || order.status === "refunded") && (
        <>
          <ClearBagOnce />
          <p className="text-[11px] uppercase tracking-[0.3em] text-wine">We&apos;re sorry</p>
          <h1 className="mt-3 font-display text-4xl">This piece sold out while you were paying</h1>
          <p className="mt-4 text-stone">
            {order.status === "refunded"
              ? "Your payment has been refunded."
              : "Your payment was received and will be refunded in full. Our team will contact you shortly."}{" "}
            Please quote order {order.order_number} if you contact us.
          </p>
        </>
      )}
      {order.status === "cancelled" && (
        <h1 className="font-display text-4xl">This order was cancelled</h1>
      )}

      <div className="mt-10 border-t border-ink/10 pt-6">
        <p className="text-sm">
          Order <strong>{order.order_number}</strong>
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-4">
              <span>
                {i.quantity} × {i.brand} {i.name} <span className="text-stone">({i.size})</span>
              </span>
              <span className="tabular-nums">{formatKES(i.unit_price_kes * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex justify-between border-t border-ink/10 pt-4 font-medium">
          <span>Total</span>
          <span className="tabular-nums">{formatKES(order.total_kes)}</span>
        </p>
      </div>
      <p className="mt-10 text-sm text-stone">
        Questions? Contact {site.name} on {site.contacts.phoneDisplay} and quote your order number.
      </p>
      <Link href="/shop" className="mt-8 inline-block border border-ink px-8 py-4 text-xs uppercase tracking-[0.3em] hover:bg-ink hover:text-ivory">
        Continue shopping
      </Link>
    </div>
  );
}

/** Keep checking for the payment only for the first half hour. */
function startedWithin(createdAt: string, minutes: number): boolean {
  return Date.now() - new Date(createdAt).getTime() < minutes * 60_000;
}
