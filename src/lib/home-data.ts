import "server-only";
import { connection } from "next/server";
import { getLiveProducts } from "@/lib/data";
import { createPublicClient } from "@/lib/supabase/server";
import { totalStock } from "@/lib/stock";

export type Announcement = { id: string; message: string; link_path: string | null };

/** Messages for the top bar that are switched on and within their dates right now. */
export async function getCurrentAnnouncements(): Promise<Announcement[]> {
  await connection();
  const { data, error } = await createPublicClient()
    .from("announcements")
    .select("id, message, link_path")
    .order("created_at", { ascending: true })
    .limit(10);
  if (error) {
    // Before migration 0006 is run, or if the database is briefly down,
    // the bar simply shows the default message.
    console.error("announcements load failed", error.code, error.message);
    return [];
  }
  return data ?? [];
}

export type HeroSlide = {
  slug: string;
  name: string;
  brand: string;
  priceKes: number;
  imagePath: string;
  category: string;
};

/** The 5 newest in-stock pieces with a photo: each day's new arrivals lead the showcase automatically. */
export async function getHeroSlides(limit = 5): Promise<HeroSlide[]> {
  const products = await getLiveProducts({ limit: 40 });
  return products
    .filter((p) => p.product_images.length > 0 && totalStock(p.product_sizes) > 0)
    .slice(0, limit)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      priceKes: p.price_kes,
      imagePath: p.product_images[0].path,
      category: p.category,
    }));
}
