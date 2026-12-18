import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/dashboard/AutoRefresh";
import { BarList, Card, Delta, Tile } from "@/components/dashboard/parts";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { StockBadge } from "@/components/StockBadge";
import { formatKES } from "@/lib/format";
import { change, getDashboard, inventoryByProduct, isPeriod, PERIODS, type PeriodId } from "@/lib/reports";
import { LOW_STOCK_THRESHOLD } from "@/lib/stock";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage({ searchParams }: PageProps<"/admin/dashboard">) {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading your dashboard…</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

const time = new Intl.DateTimeFormat("en-KE", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi" });
const date = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });

function ago(iso: string | null, now: number) {
  if (!iso) return "Never sold";
  const d = Math.floor((now - Date.parse(iso)) / 86_400_000);
  return d <= 0 ? "Sold today" : d === 1 ? "Sold yesterday" : `Last sold ${d} days ago`;
}

const INV_FILTERS = [
  { id: "all", label: "All" },
  { id: "out", label: "Out of stock" },
  { id: "low", label: "Almost gone" },
  { id: "in", label: "In stock" },
] as const;

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin/dashboard">["searchParams"] }) {
  const params = await searchParams;
  const periodId: PeriodId = isPeriod(params.period) ? params.period : "30d";
  const invFilter = INV_FILTERS.some((f) => f.id === params.inv) ? (params.inv as string) : "all";
  const d = await getDashboard(periodId);
  const products = inventoryByProduct(d.inventory);
  const periodLabel = d.range.period.label.toLowerCase();

  const aov = d.current.orders ? d.current.revenue_kes / d.current.orders : 0;
  const prevAov = d.previous.orders ? d.previous.revenue_kes / d.previous.orders : 0;

  // Stock totals
  const totals = products.reduce(
    (a, p) => ({
      received: a.received + p.received,
      sold: a.sold + p.sold,
      remaining: a.remaining + p.remaining,
      value: a.value + p.remaining * p.price,
    }),
    { received: 0, sold: 0, remaining: 0, value: 0 },
  );

  // Risk lists (per size, because a sold-out size is a lost sale).
  const outOfStock = d.inventory
    .filter((r) => r.remaining === 0 && r.status === "active")
    .sort((a, b) => b.waiting - a.waiting || b.sold_90d - a.sold_90d)
    .slice(0, 12);
  const almostGone = d.inventory
    .filter((r) => r.remaining > 0 && r.remaining <= LOW_STOCK_THRESHOLD && r.status === "active")
    .map((r) => ({ ...r, daysLeft: r.sold_30d > 0 ? Math.round(r.remaining / (r.sold_30d / 30)) : null }))
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999))
    .slice(0, 12);
  const slowMovers = products
    .filter((p) => p.remaining > 0 && p.status === "active")
    .sort((a, b) => a.sold90 - b.sold90 || b.remaining * b.price - a.remaining * a.price)
    .slice(0, 6);

  const shown = products.filter((p) =>
    invFilter === "out" ? p.remaining === 0
      : invFilter === "low" ? p.remaining > 0 && p.remaining <= LOW_STOCK_THRESHOLD
      : invFilter === "in" ? p.remaining > LOW_STOCK_THRESHOLD
      : true,
  );

  const href = (q: { period?: string; inv?: string }) =>
    `/admin/dashboard?period=${q.period ?? periodId}&inv=${q.inv ?? invFilter}`;

  return (
    <div className="space-y-6">
      <AutoRefresh />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-1 text-sm text-stone">
            <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-600 align-middle" /> Live · updated{" "}
            {time.format(new Date(d.generatedAt))} (refreshes every minute)
          </p>
        </div>
      </div>

      {d.hasDemoSales && (
        <p className="rounded-xl bg-gold/10 p-4 text-sm">
          <strong>Demo data:</strong> the sales shown are imaginary, for the portfolio demo. Real orders replace them once
          checkout goes live.
        </p>
      )}

      {/* Period filter */}
      <nav aria-label="Period" className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <Link key={p.id} href={href({ period: p.id })} aria-current={p.id === periodId ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm ${p.id === periodId ? "bg-wine text-ivory" : "border border-ink/15 bg-white hover:border-ink"}`}>
            {p.label}
          </Link>
        ))}
      </nav>

      {/* Headline numbers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label={`Sales, ${periodLabel}`} value={formatKES(d.current.revenue_kes)}>
          <Delta value={change(d.current.revenue_kes, d.previous.revenue_kes)} />
        </Tile>
        <Tile label="Orders" value={d.current.orders.toLocaleString("en-KE")}>
          <Delta value={change(d.current.orders, d.previous.orders)} />
        </Tile>
        <Tile label="Items sold" value={d.current.items.toLocaleString("en-KE")}>
          <Delta value={change(d.current.items, d.previous.items)} />
        </Tile>
        <Tile label="Average order" value={formatKES(aov)}>
          <Delta value={change(aov, prevAov)} />
        </Tile>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Sales over time" subtitle={`KSh per ${d.range.period.bucket}, ${periodLabel}. Previous period: ${formatKES(d.previous.revenue_kes)}.`}>
          <SalesChart points={d.series} bucket={d.range.period.bucket} />
        </Card>
        <Card title="Today vs your usual day" subtitle={`Today so far: ${formatKES(d.today.revenue_kes)} from ${d.today.orders} orders.`}>
          <table className="w-full text-sm">
            <thead className="text-left text-stone">
              <tr><th className="pb-2 font-normal">Compared with</th><th className="pb-2 text-right font-normal">Avg day</th><th className="pb-2 text-right font-normal">Today</th></tr>
            </thead>
            <tbody>
              {d.usualDay.map((u) => {
                const c = change(d.today.revenue_kes, u.averageRevenue);
                const names: Record<number, string> = { 7: "Last 7 days", 30: "Last 30 days", 91: "Last 3 months", 182: "Last 6 months", 365: "Last 12 months" };
                return (
                  <tr key={u.days} className="border-t border-ink/5">
                    <td className="py-2">{names[u.days]}</td>
                    <td className="py-2 text-right tabular-nums">{formatKES(u.averageRevenue)}</td>
                    <td className={`py-2 text-right tabular-nums ${c === null ? "text-stone" : c >= 0 ? "text-green-800" : "text-wine"}`}>
                      {c === null ? "–" : `${c >= 0 ? "▲" : "▼"} ${Math.abs(c).toFixed(0)}%`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-stone">Today is still in progress, so it usually starts below average.</p>
        </Card>
      </div>

      {/* Risk */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={`Out of stock (${d.inventory.filter((r) => r.remaining === 0 && r.status === "active").length} sizes)`} subtitle="Lost sales: reorder these first. Shoppers waiting are on the Notify Me list.">
          {outOfStock.length === 0 ? <p className="text-sm text-stone">Nothing is out of stock.</p> : (
            <ul className="divide-y divide-ink/5 text-sm">
              {outOfStock.map((r) => (
                <li key={r.product_id + r.size_label} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <Link href={`/admin/products/${r.product_id}/edit`} className="block truncate font-medium hover:underline">{r.brand} · {r.name}</Link>
                    <p className="text-stone">Size {r.size_label} · {ago(r.last_sold_at, Date.parse(d.generatedAt))}</p>
                  </div>
                  {r.waiting > 0 && <span className="shrink-0 rounded-full bg-gold/10 px-2 py-1 text-xs text-gold">{r.waiting} waiting</span>}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Almost gone" subtitle={`${LOW_STOCK_THRESHOLD} or fewer left. "Days left" is based on the last 30 days of sales.`}>
          {almostGone.length === 0 ? <p className="text-sm text-stone">No sizes are running low.</p> : (
            <ul className="divide-y divide-ink/5 text-sm">
              {almostGone.map((r) => (
                <li key={r.product_id + r.size_label} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <Link href={`/admin/products/${r.product_id}/edit`} className="block truncate font-medium hover:underline">{r.brand} · {r.name}</Link>
                    <p className="text-stone">Size {r.size_label} · {r.remaining} left · {r.sold_30d} sold in 30 days</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-xs ${r.daysLeft !== null && r.daysLeft <= 14 ? "bg-wine/10 text-wine" : "bg-sand text-stone"}`}>
                    {r.daysLeft === null ? "Slow" : `~${r.daysLeft} days left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Best sellers */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Best-selling products" subtitle={`By sales, ${periodLabel}.`}>
          <BarList rows={d.topProducts.map((t) => ({ label: t.label, value: t.revenue_kes, note: `${t.quantity} sold` }))} />
        </Card>
        <Card title="Top brands" subtitle={`By sales, ${periodLabel}.`}>
          <BarList rows={d.topBrands.map((t) => ({ label: t.label, value: t.revenue_kes, note: `${t.quantity} sold` }))} />
        </Card>
        <Card title="Categories" subtitle={`By sales, ${periodLabel}.`}>
          <BarList rows={d.topCategories.map((t) => ({ label: t.label, value: t.revenue_kes }))} />
          {d.departments.length > 0 && (
            <p className="mt-4 border-t border-ink/5 pt-3 text-sm">
              {d.departments.map((t) => `${t.label === "men" ? "Men" : "Women"}: ${formatKES(t.revenue_kes)}`).join(" · ")}
            </p>
          )}
        </Card>
      </div>

      <Card title="Slow movers" subtitle="In stock but selling least in the last 3 months: ideas for a promotion or a sale.">
        <ul className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {slowMovers.map((p) => (
            <li key={p.id} className="rounded-xl bg-sand/50 p-3">
              <Link href={`/admin/products/${p.id}/edit`} className="font-medium hover:underline">{p.brand} · {p.name}</Link>
              <p className="text-stone">{p.sold90} sold in 3 months · {p.remaining} in stock ({formatKES(p.remaining * p.price)})</p>
            </li>
          ))}
        </ul>
      </Card>

      {/* Inventory */}
      <Card title="Inventory" subtitle="Bought in, sold and remaining for every product. Tap a product to see each size.">
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["Bought in", totals.received.toLocaleString("en-KE")],
            ["Sold", totals.sold.toLocaleString("en-KE")],
            ["Remaining", totals.remaining.toLocaleString("en-KE")],
            ["Stock value (at selling price)", formatKES(totals.value)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-sand/50 p-3">
              <p className="text-xs text-stone">{k}</p>
              <p className="text-xl font-semibold tabular-nums">{v}</p>
            </div>
          ))}
        </div>
        <nav aria-label="Inventory filter" className="mt-5 flex flex-wrap gap-2">
          {INV_FILTERS.map((f) => (
            <Link key={f.id} href={href({ inv: f.id }) + "#inventory"} aria-current={f.id === invFilter ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm ${f.id === invFilter ? "bg-ink text-ivory" : "border border-ink/15 hover:border-ink"}`}>
              {f.label}
            </Link>
          ))}
        </nav>
        <div id="inventory" className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-stone">
              <tr>
                <th className="py-2 font-normal">Product</th>
                <th className="py-2 text-right font-normal">Bought in</th>
                <th className="py-2 text-right font-normal">Sold</th>
                <th className="py-2 text-right font-normal">Remaining</th>
                <th className="py-2 text-right font-normal">Sold (30 days)</th>
                <th className="py-2 pl-3 font-normal">Status</th>
              </tr>
            </thead>
            {shown.map((p) => (
              <tbody key={p.id} className="border-t border-ink/10">
                <tr>
                  <td className="py-2">
                    <details className="group">
                      <summary className="cursor-pointer list-none">
                        <span className="mr-1 inline-block text-stone transition-transform group-open:rotate-90">›</span>
                        <span className="font-medium">{p.name}</span>
                        <span className="block pl-3 text-xs text-stone">{p.brand} · {p.department === "men" ? "Men" : "Women"} · {p.category}</span>
                      </summary>
                      <table className="mt-2 ml-3 text-xs">
                        <tbody>
                          {p.sizes.map((s) => (
                            <tr key={s.size_label}>
                              <td className="pr-4">Size {s.size_label}</td>
                              <td className="pr-4 text-stone">in {s.received}</td>
                              <td className="pr-4 text-stone">sold {s.sold}</td>
                              <td className={s.remaining === 0 ? "text-wine" : ""}>left {s.remaining}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </details>
                  </td>
                  <td className="py-2 text-right tabular-nums align-top">{p.received}</td>
                  <td className="py-2 text-right tabular-nums align-top">{p.sold}</td>
                  <td className="py-2 text-right tabular-nums align-top">{p.remaining}</td>
                  <td className="py-2 text-right tabular-nums align-top">{p.sold30}</td>
                  <td className="py-2 pl-3 align-top"><StockBadge quantity={p.remaining} /></td>
                </tr>
              </tbody>
            ))}
          </table>
          {shown.length === 0 && <p className="py-6 text-center text-stone">No products match this filter.</p>}
        </div>
        <p className="mt-3 text-xs text-stone">Last updated {date.format(new Date(d.generatedAt))}, {time.format(new Date(d.generatedAt))} Nairobi time.</p>
      </Card>
    </div>
  );
}
