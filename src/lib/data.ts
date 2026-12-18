import "server-only";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const PRODUCT_COLUMNS =
  "id, slug, name, brand, description, price_kes, status, department, category, created_at, product_sizes (id, label, stock, sort_order), product_images (id, path, sort_order)";

/** Logs the database's reason (visible in Vercel → Logs), then stops the page. */
function failWith(message: string, error: { code?: string; message?: string }): never {
  console.error(`${message} [${error.code ?? "?"}] ${error.message ?? ""}`);
  throw new Error(message);
}

export function sortProductParts(p: Product): Product {
  return {
    ...p,
    product_sizes: [...(p.product_sizes ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    product_images: [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  };
}

/*
 * Shop data is read fresh on every visit (no caching), because stock
 * must always be exact. connection() tells Next.js this is per-request.
 * The public client only has shopper permissions, so hidden products
 * are never returned here.
 */

export type ProductFilters = {
  department?: "women" | "men";
  category?: string;
  brand?: string;
  limit?: number;
};

export async function getLiveProducts(options: ProductFilters = {}) {
  await connection();
  const supabase = createPublicClient();
  let query = supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  if (options.department) query = query.eq("department", options.department);
  if (options.category) query = query.eq("category", options.category);
  if (options.brand) query = query.eq("brand", options.brand);
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) failWith("Could not load products.", error);
  return (data as unknown as Product[]).map(sortProductParts);
}

export async function getLiveProductBySlug(slug: string) {
  await connection();
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) return null;
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
  if (error) failWith("Could not load this product.", error);
  return data ? sortProductParts(data as unknown as Product) : null;
}

/** Brands and categories that currently have live products, for the shop filters. */
export async function getLiveFacets() {
  await connection();
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("products")
    .select("brand, department, category")
    .eq("status", "active");
  if (error) failWith("Could not load filters.", error);
  const rows = data as { brand: string; department: "women" | "men"; category: string }[];
  const sorted = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b));
  return {
    rows,
    brands: (department?: string) =>
      sorted(rows.filter((r) => !department || r.department === department).map((r) => r.brand)),
    categories: (department?: string) =>
      [...new Set(rows.filter((r) => !department || r.department === department).map((r) => r.category))],
  };
}
