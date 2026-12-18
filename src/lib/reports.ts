import "server-only";
import { requireAdmin } from "@/lib/auth";

export const PERIODS = [
  { id: "today", label: "Today", days: 1, bucket: "hour" },
  { id: "7d", label: "7 days", days: 7, bucket: "day" },
  { id: "30d", label: "30 days", days: 30, bucket: "day" },
  { id: "3m", label: "3 months", days: 91, bucket: "week" },
  { id: "6m", label: "6 months", days: 182, bucket: "week" },
  { id: "12m", label: "12 months", days: 365, bucket: "month" },
] as const;

export type PeriodId = (typeof PERIODS)[number]["id"];
export type Bucket = (typeof PERIODS)[number]["bucket"];

const DAY = 86_400_000;
const NAIROBI_OFFSET = 3 * 3_600_000; // Kenya is UTC+3 all year (no daylight saving).

/** Midnight today in Nairobi, as a real point in time. */
export function startOfTodayNairobi(now = new Date()): Date {
  const local = new Date(now.getTime() + NAIROBI_OFFSET);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - NAIROBI_OFFSET);
}

/** The chosen period (ending now) and the same-length period just before it. */
export function periodRange(id: PeriodId, now = new Date()) {
  const p = PERIODS.find((x) => x.id === id) ?? PERIODS[0];
  const from = new Date(startOfTodayNairobi(now).getTime() - (p.days - 1) * DAY);
  const to = now;
  const length = to.getTime() - from.getTime();
  return {
    period: p,
    from,
    to,
    prevFrom: new Date(from.getTime() - length),
    prevTo: from,
  };
}

export function isPeriod(v: unknown): v is PeriodId {
  return PERIODS.some((p) => p.id === v);
}

/** Percentage change, or null when there is nothing to compare with. */
export function change(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

type Totals = { revenue_kes: number; orders: number; items: number };
export type SeriesPoint = { bucket_start: string; revenue_kes: number; orders: number };
export type TopRow = { label: string; revenue_kes: number; quantity: number };
export type InventoryRow = {
  product_id: string;
  name: string;
  brand: string;
  category: string;
  department: string;
  status: string;
  price_kes: number;
  size_label: string;
  size_order: number;
  received: number;
  sold: number;
  remaining: number;
  sold_30d: number;
  sold_90d: number;
  last_sold_at: string | null;
  waiting: number;
};

function num<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = { ...row };
  for (const k of Object.keys(out)) {
    if (typeof out[k] === "string" && /^(revenue_kes|orders|items|quantity|received|sold|sold_30d|sold_90d|waiting)$/.test(k)) {
      out[k] = Number(out[k]);
    }
  }
  return out as T;
}

export async function getDashboard(periodId: PeriodId) {
  const { supabase } = await requireAdmin();
  const now = new Date();
  const r = periodRange(periodId, now);
  const today = startOfTodayNairobi(now);

  const total = async (from: Date, to: Date): Promise<Totals> => {
    const { data, error } = await supabase.rpc("report_sales_total", {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
    });
    if (error) throw new Error(`Report failed: ${error.message}`);
    const row = (data as Totals[])[0] ?? { revenue_kes: 0, orders: 0, items: 0 };
    return num(row);
  };

  const top = async (dimension: string, limit = 5): Promise<TopRow[]> => {
    const { data, error } = await supabase.rpc("report_top", {
      p_from: r.from.toISOString(),
      p_to: r.to.toISOString(),
      p_dimension: dimension,
      p_limit: limit,
    });
    if (error) throw new Error(`Report failed: ${error.message}`);
    return (data as TopRow[]).map(num);
  };

  // "Today compared with your usual day" over several look-back windows.
  const windows = [7, 30, 91, 182, 365].map((days) => ({
    days,
    from: new Date(today.getTime() - days * DAY),
    to: today,
  }));

  const [current, previous, seriesRes, todayTotals, windowTotals, topProducts, topBrands, topCategories, departments, inventoryRes, demoRes] =
    await Promise.all([
      total(r.from, r.to),
      total(r.prevFrom, r.prevTo),
      supabase.rpc("report_sales_series", {
        p_from: r.from.toISOString(),
        p_to: r.to.toISOString(),
        p_bucket: r.period.bucket,
      }),
      total(today, now),
      Promise.all(windows.map((w) => total(w.from, w.to))),
      top("product", 6),
      top("brand", 6),
      top("category", 8),
      top("department", 2),
      supabase.rpc("report_inventory"),
      supabase.from("orders").select("id").eq("is_demo", true).limit(1),
    ]);

  if (seriesRes.error) throw new Error(`Report failed: ${seriesRes.error.message}`);
  if (inventoryRes.error) throw new Error(`Report failed: ${inventoryRes.error.message}`);

  return {
    range: r,
    current,
    previous,
    series: (seriesRes.data as SeriesPoint[]).map(num),
    today: todayTotals,
    usualDay: windows.map((w, i) => ({
      days: w.days,
      averageRevenue: windowTotals[i].revenue_kes / w.days,
      averageOrders: windowTotals[i].orders / w.days,
    })),
    topProducts,
    topBrands,
    topCategories,
    departments,
    inventory: (inventoryRes.data as InventoryRow[]).map(num),
    hasDemoSales: (demoRes.data ?? []).length > 0,
    generatedAt: now.toISOString(),
  };
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

/** Combine size rows into one row per product. */
export function inventoryByProduct(rows: InventoryRow[]) {
  const map = new Map<string, {
    id: string; name: string; brand: string; category: string; department: string; status: string;
    price: number; received: number; sold: number; remaining: number; sold30: number; sold90: number;
    lastSold: string | null; waiting: number; sizes: InventoryRow[];
  }>();
  for (const r of rows) {
    const p = map.get(r.product_id) ?? {
      id: r.product_id, name: r.name, brand: r.brand, category: r.category, department: r.department,
      status: r.status, price: r.price_kes, received: 0, sold: 0, remaining: 0, sold30: 0, sold90: 0,
      lastSold: null, waiting: 0, sizes: [],
    };
    p.received += r.received;
    p.sold += r.sold;
    p.remaining += r.remaining;
    p.sold30 += r.sold_30d;
    p.sold90 += r.sold_90d;
    p.waiting += r.waiting;
    if (r.last_sold_at && (!p.lastSold || r.last_sold_at > p.lastSold)) p.lastSold = r.last_sold_at;
    p.sizes.push(r);
    map.set(r.product_id, p);
  }
  return [...map.values()];
}
