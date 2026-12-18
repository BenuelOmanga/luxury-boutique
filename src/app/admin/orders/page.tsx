import Link from "next/link";
import { Suspense } from "react";
import { OrderActions } from "@/components/admin/OrderActions";
import { AutoRefresh } from "@/components/dashboard/AutoRefresh";
import { formatKES } from "@/lib/format";
import { getOrdersForAdmin, isOrderView, ORDER_VIEWS, type AdminOrder, type OrderView } from "@/lib/orders-data";

const when = new Intl.DateTimeFormat("en-KE", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi",
});

const channelName: Record<string, string> = {
  mobile_money: "M-Pesa / Airtel Money",
  card: "Card",
  apple_pay: "Apple Pay",
  bank: "Bank",
  bank_transfer: "Bank transfer",
  demo_mpesa: "M-Pesa (demo)",
  demo_airtel_money: "Airtel Money (demo)",
  demo_card: "Card (demo)",
  demo_apple_pay: "Apple Pay (demo)",
};

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading orders…</p>}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  const params = await searchParams;
  const view: OrderView = isOrderView(params.show) ? params.show : "todo";
  const { orders, counts } = await getOrdersForAdmin(view);

  return (
    <div>
      <AutoRefresh seconds={30} />
      <h1 className="text-3xl font-semibold">Orders</h1>
      <p className="mt-1 text-stone">Orders paid on the website. This page refreshes by itself.</p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Which orders">
        {(Object.keys(ORDER_VIEWS) as OrderView[]).map((v) => {
          const count = v === "todo" ? counts.todo : v === "refund" ? counts.refund : 0;
          return (
            <Link key={v} href={`/admin/orders?show=${v}`} aria-current={v === view ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-base ${v === view ? "bg-ink text-ivory" : "border border-ink/15"}`}>
              {ORDER_VIEWS[v].label}
              {count > 0 && (
                <span className={`ml-2 rounded-full px-2 text-sm ${v === "refund" ? "bg-wine text-ivory" : "bg-gold text-ivory"}`}>{count}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {view === "unpaid" && (
        <p className="mt-4 rounded-lg bg-sand p-4 text-base">
          These shoppers started checkout but haven&apos;t paid (yet). Nothing was taken from stock. They are removed
          automatically after 90 days.
        </p>
      )}

      {orders.length === 0 ? (
        <p className="mt-16 text-center text-lg text-stone">{ORDER_VIEWS[view].empty}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusBadge({ o }: { o: AdminOrder }) {
  const [text, cls] =
    o.status === "needs_refund" ? ["Needs refund", "bg-wine text-ivory"]
    : o.status === "refunded" ? ["Refunded", "bg-sand text-stone"]
    : o.status === "pending" ? ["Not paid", "bg-sand text-stone"]
    : o.fulfilled_at ? [o.delivery_method === "pickup" ? "Collected" : "Delivered", "bg-green-100 text-green-900"]
    : ["Paid · to " + (o.delivery_method === "pickup" ? "collect" : "deliver"), "bg-gold/15 text-ink"];
  return <span className={`rounded-full px-3 py-1 text-sm ${cls}`}>{text}</span>;
}

function OrderCard({ order: o }: { order: AdminOrder }) {
  const erased = Boolean(o.personal_data_erased_at);
  return (
    <li className="rounded-xl border border-ink/10 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="text-xl font-semibold">{o.order_number}</p>
          <StatusBadge o={o} />
        </div>
        <p className="text-xl tabular-nums">{formatKES(o.total_kes)}</p>
      </div>
      <p className="mt-1 text-stone">
        {when.format(new Date(o.paid_at ?? o.created_at))}
        {o.payment_channel && ` · ${channelName[o.payment_channel] ?? o.payment_channel}`}
      </p>

      {o.problem && o.status === "needs_refund" && (
        <p className="mt-3 rounded-lg bg-wine/10 p-3 text-base text-wine">{o.problem}</p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ul className="space-y-1 text-base">
          {o.order_items.map((i, n) => (
            <li key={n}>
              {i.quantity} × {i.brand} {i.product_name} <span className="text-stone">(size {i.size_label})</span>
            </li>
          ))}
        </ul>
        <div className="text-base">
          {erased ? (
            <p className="text-stone">Customer details erased on request.</p>
          ) : (
            <>
              <p className="font-medium">{o.customer_name}</p>
              {o.customer_phone && (
                <p><a href={`tel:${o.customer_phone}`} className="underline underline-offset-4">{o.customer_phone}</a></p>
              )}
              {o.customer_email && (
                <p><a href={`mailto:${o.customer_email}`} className="break-all underline underline-offset-4">{o.customer_email}</a></p>
              )}
              <p className="mt-1 text-stone">
                {o.delivery_method === "pickup" ? "Will collect in store" : `Deliver to: ${o.delivery_address ?? "—"}`}
              </p>
            </>
          )}
        </div>
      </div>

      {o.status !== "pending" && (
        <div className="mt-4 border-t border-ink/10 pt-4">
          <OrderActions
            id={o.id}
            number={o.order_number}
            pickup={o.delivery_method === "pickup"}
            canDeliver={o.status === "paid" && !o.fulfilled_at}
            canRefund={o.status === "needs_refund"}
            canErase={!erased}
          />
          {o.payment_reference && (
            <p className="mt-3 text-xs text-stone">Paystack reference: {o.payment_reference}</p>
          )}
        </div>
      )}
    </li>
  );
}
