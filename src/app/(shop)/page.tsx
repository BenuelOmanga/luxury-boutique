import Link from "next/link";
import { Suspense } from "react";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { getLiveProducts } from "@/lib/data";
import { site } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <section className="border-b border-ink/10">
        <div className="mx-auto max-w-7xl px-5 py-24 text-center sm:px-8 sm:py-36">
          <p className="text-[11px] uppercase tracking-[0.35em] text-gold">{site.tagline}</p>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl leading-[1.05] sm:text-7xl">
            Dressed for the <em className="italic">moment</em> that matters.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-stone">
            Hand-picked pieces from the houses worn on red carpets and in the city, delivered across
            Kenya.
          </p>
          <Link
            href="/shop"
            className="mt-10 inline-block border border-ink px-10 py-4 text-xs uppercase tracking-[0.25em] transition-colors hover:bg-ink hover:text-ivory"
          >
            Explore the collection
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-display text-3xl sm:text-4xl">New arrivals</h2>
          <Link href="/shop" className="text-xs uppercase tracking-[0.2em] text-stone hover:text-ink">
            View all
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={3} />}>
          <NewArrivals />
        </Suspense>
      </section>
    </>
  );
}

async function NewArrivals() {
  const products = await getLiveProducts({ limit: 6 });
  if (products.length === 0) {
    return <p className="text-sm text-stone">New pieces are arriving soon.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 3} />
      ))}
    </div>
  );
}
