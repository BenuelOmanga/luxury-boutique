import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { CATEGORIES, isDepartment, type Department } from "@/lib/catalog";
import { getLiveFacets, getLiveProducts } from "@/lib/data";

export const metadata: Metadata = { title: "Shop" };

type Params = Awaited<PageProps<"/shop">["searchParams"]>;

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <Suspense fallback={<><h1 className="font-display text-4xl sm:text-5xl">The collection</h1><div className="mt-10"><ProductGridSkeleton /></div></>}>
        <Collection searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function one(v: Params[string]) {
  return typeof v === "string" ? v : undefined;
}

function shopHref(f: { dept?: string; category?: string; brand?: string }) {
  const q = new URLSearchParams();
  if (f.dept) q.set("dept", f.dept);
  if (f.category) q.set("category", f.category);
  if (f.brand) q.set("brand", f.brand);
  const s = q.toString();
  return s ? `/shop?${s}` : "/shop";
}

async function Collection({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const params = await searchParams;
  const deptRaw = one(params.dept);
  const dept: Department | undefined = isDepartment(deptRaw) ? deptRaw : undefined;
  const facets = await getLiveFacets();

  // Only accept filters that exist, in the right order.
  const liveCategories = facets.categories(dept);
  const ordered = dept
    ? CATEGORIES[dept].filter((c) => liveCategories.includes(c))
    : [...CATEGORIES.women, ...CATEGORIES.men.map((c) => c)].filter((c, i, a) => liveCategories.includes(c) && a.indexOf(c) === i);
  const extras = liveCategories.filter((c) => !ordered.includes(c));
  const categories = [...ordered, ...extras];
  const category = categories.includes(one(params.category) ?? "") ? one(params.category) : undefined;
  const brands = facets.brands(dept);
  const brand = brands.includes(one(params.brand) ?? "") ? one(params.brand) : undefined;

  const products = await getLiveProducts({ department: dept, category, brand });
  const title = dept === "men" ? "The men's edit" : dept === "women" ? "Women" : "The collection";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl sm:text-5xl">{category ?? title}</h1>
        <p className="text-sm text-stone">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
      </div>

      <nav aria-label="Department" className="mt-8 flex gap-6 border-b border-ink/10 text-xs uppercase tracking-[0.2em]">
        {[{ id: undefined, label: "All" }, { id: "women", label: "Women" }, { id: "men", label: "Men" }].map((d) => (
          <Link key={d.label} href={shopHref({ dept: d.id })} aria-current={dept === d.id ? "page" : undefined}
            className={`-mb-px border-b-2 pb-3 ${dept === d.id ? "border-wine text-wine" : "border-transparent hover:text-wine"}`}>
            {d.label}
          </Link>
        ))}
      </nav>

      <nav aria-label="Category" className="mt-6 flex flex-wrap gap-2">
        <Chip href={shopHref({ dept, brand })} active={!category}>All categories</Chip>
        {categories.map((c) => (
          <Chip key={c} href={shopHref({ dept, category: c, brand })} active={c === category}>{c}</Chip>
        ))}
      </nav>

      <nav aria-label="Brand" className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[11px] uppercase tracking-[0.2em] text-stone">Brand</span>
        <Chip small href={shopHref({ dept, category })} active={!brand}>All</Chip>
        {brands.map((b) => (
          <Chip small key={b} href={shopHref({ dept, category, brand: b })} active={b === brand}>{b}</Chip>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="mt-12 text-sm text-stone">Nothing here yet. New pieces are arriving soon.</p>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      )}
    </>
  );
}

function Chip({ href, active, small, children }: { href: string; active: boolean; small?: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`rounded-full border uppercase transition-colors ${small ? "px-3 py-1 text-[10px] tracking-[0.12em]" : "px-4 py-2 text-xs tracking-[0.15em]"} ${
        active ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink"}`}>
      {children}
    </Link>
  );
}
