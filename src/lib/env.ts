/**
 * Public Supabase settings. These two values are safe to show in the
 * browser: the database's Row Level Security rules decide what they can do.
 * Never put the "secret" / "service_role" key in a NEXT_PUBLIC_ variable.
 */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Supabase settings. Copy .env.example to .env.local and fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  return { url, key };
}

export const PRODUCT_IMAGES_BUCKET = "product-images";

export function publicImageUrl(path: string): string {
  const { url } = supabaseEnv();
  return `${url}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${path}`;
}
