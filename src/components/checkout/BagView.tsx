"use client";

import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { setBagQuantity } from "@/lib/bag-store";
import { BAG_LIMITS } from "@/lib/checkout";
import { formatKES } from "@/lib/format";
import { useBagDetails } from "./useBagDetails";

export function BagView() {
  const { items, lines, loading, refreshing, failed, problems, total } = useBagDetails();

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl">Your bag is empty</p>
        <Link href="/shop" className="mt-6 inline-block border border-ink px-8 py-4 text-xs uppercase tracking-[0.3em] hover:bg-ink hover:text-ivory">
          Continue shopping
        </Link>
      </div>
    );
  }
  if (loading) return <p className="py-20 text-center text-stone">Loading your bag…</p>;
  if (failed) return <p className="py-20 text-center text-wine">Sorry, we couldn&apos;t load your bag. Please refresh the page.</p>;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        {lines.map((l) => {
          const max = Math.min(BAG_LIMITS.maxQuantity, Math.max(l.stock, 0));
          const short = l.available && l.stock < l.quantity;
          return (
            <li key={`${l.productId}-${l.size}`} className="flex gap-4 py-5">
              <div className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden bg-sand">
                <ProductImage path={l.imagePath} alt={`${l.brand} ${l.name}`} sizes="96px" />
              </div>
              <div className="flex flex-1 flex-col">
                <p className="text-[11px] uppercase tracking-[0.25em] text-gold">{l.brand}</p>
                {l.available ? (
                  <Link href={`/product/${l.slug}`} className="font-display text-xl hover:text-wine">{l.name}</Link>
                ) : (
                  <p className="font-display text-xl text-stone">{l.name}</p>
                )}
                <p className="mt-1 text-sm text-stone">Size {l.size} · {formatKES(l.priceKes)}</p>
                {!l.available && <p className="mt-1 text-sm text-wine">No longer available. Please remove it.</p>}
                {short && (
                  <p className="mt-1 text-sm text-wine">
                    {l.stock === 0 ? "Sold out in this size. Please remove it." : `Only ${l.stock} left. Please lower the quantity.`}
                  </p>
                )}
                <div className="mt-auto flex items-center gap-3 pt-3">
                  <div className="flex items-center border border-ink/20">
                    <button type="button" aria-label="One less" className="px-3 py-2"
                      onClick={() => setBagQuantity(l.productId, l.size, l.quantity - 1)}>−</button>
                    <span className="min-w-8 text-center text-sm tabular-nums">{l.quantity}</span>
                    <button type="button" aria-label="One more" className="px-3 py-2 disabled:opacity-30"
                      disabled={!l.available || l.quantity >= max}
                      onClick={() => setBagQuantity(l.productId, l.size, l.quantity + 1)}>+</button>
                  </div>
                  <button type="button" className="text-xs uppercase tracking-[0.2em] text-stone underline underline-offset-4 hover:text-wine"
                    onClick={() => setBagQuantity(l.productId, l.size, 0)}>
                    Remove
                  </button>
                  <p className="ml-auto text-sm tabular-nums">{formatKES(l.priceKes * l.quantity)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="h-fit bg-sand/50 p-6">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{formatKES(total)}</dd></div>
          <div className="flex justify-between text-stone"><dt>Delivery within Nairobi</dt><dd>Free</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-medium"><dt>Total</dt><dd className="tabular-nums">{formatKES(total)}</dd></div>
        </dl>
        {problems.length > 0 ? (
          <p className="mt-6 text-sm text-wine">Please fix the items marked above before paying.</p>
        ) : (
          <Link href="/checkout" aria-disabled={refreshing}
            className="mt-6 block bg-ink py-4 text-center text-xs uppercase tracking-[0.3em] text-ivory hover:opacity-90">
            Checkout
          </Link>
        )}
        <p className="mt-4 text-xs leading-relaxed text-stone">
          Pay with M-Pesa, Airtel Money, Visa, Mastercard or Apple Pay on Paystack&apos;s secure page.
        </p>
      </aside>
    </div>
  );
}
