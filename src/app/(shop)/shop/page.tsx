import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { getLiveBrands, getLiveProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">The collection</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Collection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Collection({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const params = await searchParams;
  const requested = typeof params.brand === "string" ? params.brand : undefined;
  const brands = await getLiveBrands();
  // Only filter by a brand that actually exists in the shop.
  const brand = requested && brands.includes(requested) ? requested : undefined;
  const products = await getLiveProducts({ brand });

  return (
    <>
      <nav aria-label="Filter by brand" className="mt-8 mb-12 flex flex-wrap gap-2">
        <FilterLink href="/shop" active={!brand}>
          All
        </FilterLink>
        {brands.map((b) => (
          <FilterLink key={b} href={`/shop?brand=${encodeURIComponent(b)}`} active={b === brand}>
            {b}
          </FilterLink>
        ))}
      </nav>
      {products.length === 0 ? (
        <p className="text-sm text-stone">Nothing here yet. New pieces are arriving soon.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 3} />
          ))}
        </div>
      )}
    </>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.15em] transition-colors ${
        active ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink"
      }`}
    >
      {children}
    </Link>
  );
}
