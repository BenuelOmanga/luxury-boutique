import "server-only";
import { requireAdmin } from "@/lib/auth";
import { PRODUCT_COLUMNS, sortProductParts } from "@/lib/data";
import type { Product } from "@/lib/types";
import { isUuid } from "@/lib/validation";

/** All products, including hidden ones. Owner only. */
export async function getAllProductsForAdmin() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: waiting }] = await Promise.all([
    supabase.from("products").select(PRODUCT_COLUMNS).order("created_at", { ascending: false }),
    supabase.from("notify_requests").select("product_id"),
  ]);
  if (error) throw new Error("Could not load products.");
  const waitingCount = new Map<string, number>();
  for (const r of waiting ?? []) {
    waitingCount.set(r.product_id, (waitingCount.get(r.product_id) ?? 0) + 1);
  }
  return (data as unknown as Product[]).map((p) => ({
    product: sortProductParts(p),
    waiting: waitingCount.get(p.id) ?? 0,
  }));
}

export async function getProductForAdmin(id: string) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return null;
  const { data } = await supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle();
  return data ? sortProductParts(data as unknown as Product) : null;
}

export async function getWaitingList(id: string) {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return [];
  const { data } = await supabase
    .from("notify_requests")
    .select("email, size_label, created_at")
    .eq("product_id", id)
    .order("created_at", { ascending: true });
  return data ?? [];
}
