"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { completeDemoPayment, type DemoPayState } from "@/app/actions/demo-payment";
import { formatKES } from "@/lib/format";
import { site } from "@/lib/site";

type Method = "mpesa" | "airtel" | "card" | "apple_pay";

const METHODS: { id: Method; label: string }[] = [
  { id: "mpesa", label: "M-Pesa" },
  { id: "airtel", label: "Airtel Money" },
  { id: "card", label: "Visa / Mastercard" },
  { id: "apple_pay", label: "Apple Pay" },
];

const field = "mt-2 w-full border border-ink/20 bg-white px-4 py-3 text-base outline-none focus:border-ink";
const lbl = "text-[11px] uppercase tracking-[0.25em] text-stone";
const payBtn = "mt-6 w-full bg-ink py-4 text-xs uppercase tracking-[0.3em] text-ivory hover:opacity-90 disabled:opacity-60";

export function DemoPayment({ reference, total, orderNumber }: { reference: string; total: number; orderNumber: string }) {
  const [method, setMethod] = useState<Method>("mpesa");
  const [promptSent, setPromptSent] = useState(false);
  const [phone, setPhone] = useState("");
  const [state, formAction, pending] = useActionState<DemoPayState, FormData>(completeDemoPayment, {});
  const mobile = method === "mpesa" || method === "airtel";
  const wallet = method === "mpesa" ? "M-PESA" : "Airtel Money";

  return (
    <form action={formAction} className="border border-ink/10 bg-white p-6 sm:p-8">
      <input type="hidden" name="reference" value={reference} />
      <input type="hidden" name="method" value={method} />
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-stone">Order {orderNumber}</p>
        <p className="font-display text-3xl tabular-nums">{formatKES(total)}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" role="tablist" aria-label="Payment method">
        {METHODS.map((m) => (
          <button key={m.id} type="button" role="tab" aria-selected={method === m.id}
            onClick={() => { setMethod(m.id); setPromptSent(false); }}
            className={`border px-3 py-3 text-sm ${method === m.id ? "border-ink bg-ink text-ivory" : "border-ink/15 hover:border-ink"}`}>
            {m.label}
          </button>
        ))}
      </div>

      {state.error && <p role="alert" className="mt-4 text-sm text-wine">{state.error}</p>}

      {mobile && (
        <div className="mt-6">
          <label className="block">
            <span className={lbl}>{wallet} phone number</span>
            <input name="phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="0712 345 678" className={field} />
          </label>
          {!promptSent ? (
            <button type="button" className={payBtn} disabled={phone.replace(/\D/g, "").length < 9}
              onClick={() => setPromptSent(true)}>
              Send payment prompt to my phone
            </button>
          ) : (
            <div className="mx-auto mt-6 max-w-xs rounded-[2rem] border-8 border-ink bg-[#f2f2f2] p-5 shadow-xl">
              <p className="text-center text-[10px] uppercase tracking-widest text-stone">Demo phone screen</p>
              <p className="mt-3 text-sm">
                Do you want to pay <strong>{formatKES(total)}</strong> to <strong>{site.name.toUpperCase()}</strong>?
              </p>
              <label className="mt-3 block text-sm">
                Enter {wallet} PIN
                <input name="pin" type="password" inputMode="numeric" maxLength={4} autoFocus
                  className="mt-1 w-full border border-ink/30 bg-white px-3 py-2 text-center tracking-[0.5em]" />
              </label>
              <p className="mt-1 text-[11px] text-stone">Demo: type any 4 digits.</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setPromptSent(false)} className="border border-ink/30 py-2 text-sm">Cancel</button>
                <button type="submit" disabled={pending} className="bg-[#3aa335] py-2 text-sm text-white disabled:opacity-60">
                  {pending ? "…" : "OK"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {method === "card" && (
        <div className="mt-6 space-y-4">
          <p className="bg-sand p-3 text-sm">Demo card: <strong className="tabular-nums">4084 0840 8408 4081</strong>, any future expiry, any 3-digit CVV. Never enter a real card on this demo.</p>
          <label className="block">
            <span className={lbl}>Card number</span>
            <input name="card" inputMode="numeric" autoComplete="off" placeholder="4084 0840 8408 4081" maxLength={19} className={field} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className={lbl}>Expiry (MM/YY)</span>
              <input name="expiry" autoComplete="off" placeholder="12/30" maxLength={5} className={field} />
            </label>
            <label className="block">
              <span className={lbl}>CVV</span>
              <input name="cvv" inputMode="numeric" autoComplete="off" placeholder="123" maxLength={3} className={field} />
            </label>
          </div>
          <button type="submit" disabled={pending} className={payBtn}>{pending ? "Processing…" : `Pay ${formatKES(total)}`}</button>
        </div>
      )}

      {method === "apple_pay" && (
        <div className="mt-6">
          <p className="text-sm text-stone">On a real iPhone or Mac this opens Apple Pay. In the demo, tap below.</p>
          <button type="submit" disabled={pending} className="mt-4 w-full rounded-lg bg-black py-4 text-base text-white disabled:opacity-60">
            {pending ? "Processing…" : "Pay with Apple Pay (demo)"}
          </button>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-stone">
        <Link href="/bag" className="underline underline-offset-4">Cancel and return to bag</Link>
      </p>
    </form>
  );
}
