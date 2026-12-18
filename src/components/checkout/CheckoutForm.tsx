"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { startCheckout, type CheckoutState } from "@/app/actions/checkout";
import { formatKES } from "@/lib/format";
import { useBagDetails } from "./useBagDetails";

const field = "mt-2 w-full border border-ink/20 bg-transparent px-4 py-3 text-base outline-none focus:border-ink";
const label = "text-[11px] uppercase tracking-[0.25em] text-stone";

export function CheckoutForm() {
  const { items, lines, loading, failed, problems, total } = useBagDetails();
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(startCheckout, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const [method, setMethod] = useState(v.deliveryMethod === "pickup" ? "pickup" : "delivery");

  if (items.length === 0) {
    return (
      <p className="py-16 text-center text-stone">
        Your bag is empty. <Link href="/shop" className="text-ink underline underline-offset-4">Continue shopping</Link>
      </p>
    );
  }
  if (loading) return <p className="py-16 text-center text-stone">Loading…</p>;
  if (failed) return <p className="py-16 text-center text-wine">Sorry, we couldn&apos;t load your bag. Please refresh the page.</p>;
  if (problems.length > 0) {
    return (
      <p className="py-16 text-center text-wine">
        Some items in your bag have changed. <Link href="/bag" className="text-ink underline underline-offset-4">Review your bag</Link>
      </p>
    );
  }

  return (
    <form action={formAction} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]" noValidate>
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      <div className="space-y-6">
        {state.message && (
          <p role="alert" className="border border-wine/30 bg-wine/5 p-4 text-sm text-wine">{state.message}</p>
        )}
        <h2 className="font-display text-2xl">Your details</h2>
        <label className="block">
          <span className={label}>Full name</span>
          <input name="name" defaultValue={v.name} autoComplete="name" maxLength={120} required className={field} />
          {e.name && <span className="mt-1 block text-sm text-wine">{e.name}</span>}
        </label>
        <label className="block">
          <span className={label}>Email (for your receipt)</span>
          <input name="email" type="email" defaultValue={v.email} autoComplete="email" maxLength={254} required className={field} />
          {e.email && <span className="mt-1 block text-sm text-wine">{e.email}</span>}
        </label>
        <label className="block">
          <span className={label}>Mobile number (M-Pesa or Airtel)</span>
          <input name="phone" type="tel" inputMode="tel" defaultValue={v.phone} autoComplete="tel" placeholder="0712 345 678" maxLength={20} required className={field} />
          {e.phone && <span className="mt-1 block text-sm text-wine">{e.phone}</span>}
        </label>

        <fieldset>
          <legend className="font-display text-2xl">Delivery</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { id: "delivery", title: "Deliver to me", note: "Free within Nairobi" },
              { id: "pickup", title: "Collect in store", note: "Westlands, Nairobi" },
            ].map((o) => (
              <label key={o.id} className={`cursor-pointer border p-4 ${method === o.id ? "border-ink" : "border-ink/15"}`}>
                <input type="radio" name="deliveryMethod" value={o.id} checked={method === o.id}
                  onChange={() => setMethod(o.id)} className="sr-only" />
                <span className="block text-sm font-medium">{o.title}</span>
                <span className="block text-xs text-stone">{o.note}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {method === "delivery" && (
          <label className="block">
            <span className={label}>Delivery address</span>
            <textarea name="address" defaultValue={v.address} maxLength={500} rows={3}
              placeholder="Area, street, building, house number" className={field} />
            {e.address && <span className="mt-1 block text-sm text-wine">{e.address}</span>}
          </label>
        )}

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-wine" />
          <span>
            I have read the <Link href="/privacy" target="_blank" className="underline underline-offset-4">Privacy Notice</Link>.
            My details are used only to process and deliver this order.
          </span>
        </label>
        {e.consent && <span className="block text-sm text-wine">{e.consent}</span>}
      </div>

      <aside className="h-fit bg-sand/50 p-6">
        <h2 className="font-display text-2xl">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((l) => (
            <li key={`${l.productId}-${l.size}`} className="flex justify-between gap-4">
              <span>{l.quantity} × {l.name} <span className="text-stone">({l.size})</span></span>
              <span className="tabular-nums">{formatKES(l.priceKes * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between text-stone"><dt>Delivery</dt><dd>Free</dd></div>
          <div className="flex justify-between text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{formatKES(total)}</dd></div>
        </dl>
        <button type="submit" disabled={pending}
          className="mt-6 w-full bg-ink py-4 text-xs uppercase tracking-[0.3em] text-ivory hover:opacity-90 disabled:opacity-60">
          {pending ? "Connecting to Paystack…" : `Pay ${formatKES(total)}`}
        </button>
        <p className="mt-4 text-xs leading-relaxed text-stone">
          You&apos;ll choose M-Pesa, Airtel Money, card or Apple Pay on Paystack&apos;s secure page. We never see your card
          number or PIN. Your items are only reserved once payment is confirmed.
        </p>
        <p className="mt-2 text-xs font-medium text-wine">Demo shop: payments run in test mode and no real money is taken.</p>
      </aside>
    </form>
  );
}
