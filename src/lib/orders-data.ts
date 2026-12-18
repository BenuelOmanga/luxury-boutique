import "server-only";
import { requireAdmin } from "@/lib/auth";

export type AdminOrder = {
  id: string;
  order_number: string;
  status: "pending" | "paid" | "needs_refund" | "cancelled" | "refunded";
  total_kes: number;
  created_at: string;
  paid_at: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  delivery_method: "delivery" | "pickup" | null;
  delivery_address: string | null;
  payment_channel: string | null;
  payment_reference: string | null;
  problem: string | null;
  fulfilled_at: string | null;
  refunded_at: string | null;
  personal_data_erased_at: string | null;
  order_items: { product_name: string; brand: string; size_label: string; quantity: number; unit_price_kes: number }[];
};

export const ORDER_VIEWS = {
  todo: { label: "To deliver", empty: "Nothing waiting. New paid orders appear here." },
  refund: { label: "Needs refund", empty: "No problem orders." },
  done: { label: "Delivered", empty: "No delivered orders yet." },
  unpaid: { label: "Unpaid", empty: "No unpaid checkouts." },
} as const;
export type OrderView = keyof typeof ORDER_VIEWS;

export function isOrderView(v: unknown): v is OrderView {
  return typeof v === "string" && v in ORDER_VIEWS;
}

/** Online orders (not the demo history). Owner only. */
export async function getOrdersForAdmin(view: OrderView) {
  const { supabase } = await requireAdmin();
  let q = supabase
    .from("orders")
    .select(
      "id, order_number, status, total_kes, created_at, paid_at, customer_name, customer_email, customer_phone, delivery_method, delivery_address, payment_channel, payment_reference, problem, fulfilled_at, refunded_at, personal_data_erased_at, order_items (product_name, brand, size_label, quantity, unit_price_kes)",
    )
    .eq("is_demo", false)
    .order("created_at", { ascending: false })
    .limit(200);
  if (view === "todo") q = q.eq("status", "paid").is("fulfilled_at", null);
  if (view === "refund") q = q.in("status", ["needs_refund", "refunded"]);
  if (view === "done") q = q.eq("status", "paid").not("fulfilled_at", "is", null);
  if (view === "unpaid") q = q.eq("status", "pending");
  const [{ data, error }, counts] = await Promise.all([
    q,
    supabase.from("orders").select("status, fulfilled_at").eq("is_demo", false).in("status", ["paid", "needs_refund"]),
  ]);
  if (error) {
    console.error("orders load failed", error.code, error.message);
    throw new Error("Could not load orders.");
  }
  const rows = counts.data ?? [];
  return {
    orders: (data ?? []) as AdminOrder[],
    counts: {
      todo: rows.filter((r) => r.status === "paid" && !r.fulfilled_at).length,
      refund: rows.filter((r) => r.status === "needs_refund").length,
    },
  };
}
