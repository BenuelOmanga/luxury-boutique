import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { DemoPayment } from "@/components/checkout/DemoPayment";
import { isPaymentReference } from "@/lib/checkout";
import { paymentsMode } from "@/lib/paystack";
import { createServiceClient } from "@/lib/supabase/service";

export const metadata: Metadata = { title: "Demo payment", robots: { index: false, follow: false } };

export default function DemoPayPage({ params }: PageProps<"/pay/demo/[reference]">) {
  return (
    <div className="mx-auto max-w-xl px-5 py-12 sm:px-8">
      <div className="border-2 border-dashed border-wine bg-wine/5 p-4 text-center text-sm text-wine">
        <strong className="uppercase tracking-[0.2em]">Demo payment</strong>
        <br />
        This portfolio shop isn&apos;t connected to a real payment provider. No money is taken and no real M-Pesa
        prompt is sent. Everything else (stock, orders, dashboard) works exactly as it would for real.
      </div>
      <h1 className="mt-8 font-display text-4xl">Choose how to pay</h1>
      <div className="mt-6">
        <Suspense fallback={<p className="py-10 text-center text-stone">Loading…</p>}>
          <Content params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Content({ params }: { params: PageProps<"/pay/demo/[reference]">["params"] }) {
  await connection();
  const { reference } = await params;
  if (paymentsMode() !== "demo" || !isPaymentReference(reference)) notFound();
  const { data, error } = await createServiceClient().rpc("order_confirmation", { p_reference: reference });
  const order = (data as { status: string; total_kes: number; order_number: string }[] | null)?.[0];
  if (error || !order) notFound();
  if (order.status !== "pending") redirect(`/order/${reference}`);
  return <DemoPayment reference={reference} total={order.total_kes} orderNumber={order.order_number} />;
}
