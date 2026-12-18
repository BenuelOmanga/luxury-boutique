"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestBackInStock, type NotifyState } from "@/app/actions/notify";
import { addToBag, useBag } from "@/lib/bag-store";
import { BAG_LIMITS } from "@/lib/checkout";
import { stockBadge } from "@/lib/stock";

type Size = { label: string; stock: number };

const toneClass = {
  in: "text-ink/70",
  low: "text-wine",
  out: "text-stone",
} as const;

export function ProductPurchase({
  productId,
  sizes,
  preview,
}: {
  productId: string;
  sizes: Size[];
  preview: boolean;
}) {
  // Pre-select the first size that is available (or the only size).
  const firstAvailable = sizes.find((s) => s.stock > 0) ?? sizes[0];
  const [selected, setSelected] = useState<string | undefined>(firstAvailable?.label);
  const [notice, setNotice] = useState<{ text: string; added: boolean } | null>(null);
  const bag = useBag();
  const size = sizes.find((s) => s.label === selected);
  const inBag = bag.find((i) => i.productId === productId && i.size === selected)?.quantity ?? 0;
  const badge = stockBadge(size?.stock ?? 0);
  const allOut = sizes.every((s) => s.stock <= 0);

  return (
    <div className="mt-8">
      {sizes.length > 1 || (sizes[0] && sizes[0].label.toLowerCase() !== "one size") ? (
        <fieldset>
          <legend className="text-[11px] uppercase tracking-[0.25em] text-stone">Size</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((s) => {
              const out = s.stock <= 0;
              const isSelected = s.label === selected;
              return (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setSelected(s.label);
                    setNotice(null);
                  }}
                  aria-pressed={isSelected}
                  className={`min-w-14 border px-4 py-3 text-sm transition-colors ${
                    isSelected ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink"
                  } ${out && !isSelected ? "text-stone line-through decoration-stone/60" : ""}`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <p
        className={`mt-6 text-xs font-medium uppercase tracking-[0.2em] ${toneClass[badge.tone]}`}
        aria-live="polite"
      >
        {allOut ? "Out of Stock" : badge.label}
      </p>

      <button
        type="button"
        disabled={!badge.canBuy}
        onClick={() => {
          if (preview || !size) {
            setNotice({ text: "Preview only. Shoppers add this to their bag here.", added: false });
            return;
          }
          if (inBag >= Math.min(size.stock, BAG_LIMITS.maxQuantity)) {
            setNotice({ text: `You already have ${inBag} of this size in your bag, the most available.`, added: true });
            return;
          }
          addToBag(productId, size.label, 1);
          setNotice({ text: "Added to your bag.", added: true });
        }}
        className="mt-4 w-full bg-ink py-4 text-xs uppercase tracking-[0.3em] text-ivory transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-stone/40 disabled:text-ivory"
      >
        {badge.canBuy ? "Add to Bag" : "Out of Stock"}
      </button>
      {notice && (
        <p className="mt-3 text-sm text-stone" role="status">
          {notice.text}{" "}
          {notice.added && (
            <Link href="/bag" className="text-ink underline underline-offset-4">
              View bag and pay
            </Link>
          )}
        </p>
      )}
      {badge.canBuy && !preview && (
        <p className="mt-3 text-xs text-stone">Pay securely with M-Pesa, Airtel Money, Visa, Mastercard or Apple Pay.</p>
      )}

      {!badge.canBuy && size && (
        <NotifyMe key={size.label} productId={productId} sizeLabel={size.label} preview={preview} />
      )}
    </div>
  );
}

function NotifyMe({
  productId,
  sizeLabel,
  preview,
}: {
  productId: string;
  sizeLabel: string;
  preview: boolean;
}) {
  const [state, formAction, pending] = useActionState<NotifyState, FormData>(
    requestBackInStock,
    { status: "idle" },
  );

  if (state.status === "done") {
    return (
      <p className="mt-6 border border-ink/10 bg-sand/60 p-4 text-sm">
        Thank you. We&apos;ll email you when size {sizeLabel} is back.
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-6 border border-ink/10 p-5">
      <p className="font-display text-xl">Notify me when back</p>
      <p className="mt-1 text-xs text-stone">
        We&apos;ll only use your email to tell you this piece is back.
      </p>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="size" value={sizeLabel} />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="notify-email">
          Email address
        </label>
        <input
          id="notify-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="Your email"
          disabled={preview}
          className="flex-1 border border-ink/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-ink"
        />
        <button
          type="submit"
          disabled={pending || preview}
          className="border border-ink px-6 py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-ivory disabled:opacity-50"
        >
          {pending ? "Saving…" : "Notify Me"}
        </button>
      </div>
      {state.status === "error" && <p className="mt-2 text-sm text-wine">{state.message}</p>}
    </form>
  );
}
