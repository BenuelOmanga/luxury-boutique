"use client";

import Link from "next/link";
import { useActionState } from "react";
import { subscribe, type SubscribeState } from "@/app/actions/subscribe";

const field = "w-full border border-ivory/30 bg-transparent px-4 py-3 text-sm text-ivory placeholder:text-ivory/50 outline-none focus:border-ivory";

export function SubscribeForm() {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(subscribe, { status: "idle" });

  if (state.status === "done") {
    return (
      <p className="border border-ivory/30 p-6 text-center font-display text-2xl" role="status">
        Thank you. You&apos;re on the list for new arrivals, offers and events.
      </p>
    );
  }
  const kept = state.status === "error" ? state : { email: "", phone: "" };

  return (
    <form action={action} className="space-y-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Email address</span>
          <input name="email" type="email" autoComplete="email" maxLength={254} placeholder="Email address"
            defaultValue={kept.email} className={field} />
        </label>
        <label className="block">
          <span className="sr-only">WhatsApp number</span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="WhatsApp number (optional)"
            defaultValue={kept.phone} className={field} />
        </label>
      </div>
      {/* Spam trap, hidden from people */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="flex items-start gap-3 text-xs leading-relaxed text-ivory/70">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-wine" />
        <span>
          Yes, send me new arrivals, offers and event news by email or WhatsApp. I can unsubscribe at any time.
          See our <Link href="/privacy" className="underline underline-offset-4">Privacy Notice</Link>.
        </span>
      </label>
      {state.status === "error" && <p className="text-sm text-[#f0b4bd]" role="alert">{state.message}</p>}
      <button type="submit" disabled={pending}
        className="w-full bg-ivory px-8 py-4 text-xs uppercase tracking-[0.3em] text-ink hover:opacity-90 disabled:opacity-60 sm:w-auto">
        {pending ? "Saving…" : "Sign me up"}
      </button>
    </form>
  );
}
