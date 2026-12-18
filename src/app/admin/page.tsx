import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions/admin";
import { ProductActions } from "@/components/admin/ProductActions";
import { ProductImage } from "@/components/ProductImage";
import { StockBadge } from "@/components/StockBadge";
import { getAllProductsForAdmin } from "@/lib/admin-data";
import { formatKES } from "@/lib/format";
import { totalStock } from "@/lib/stock";

export default function AdminHome({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading your products…</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const [params, items] = await Promise.all([searchParams, getAllProductsForAdmin()]);
  const saved = typeof params.saved === "string" ? params.saved : null;

  return (
    <div>
      {saved && (
        <p role="status" className="mb-6 rounded-lg bg-green-50 p-4 text-lg text-green-900">
          ✓ &ldquo;{saved}&rdquo; was saved.
        </p>
      )}
      {params.deleted && (
        <p role="status" className="mb-6 rounded-lg bg-green-50 p-4 text-lg text-green-900">
          ✓ The product was deleted.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Your products</h1>
        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-ink px-6 py-4 text-lg text-ivory"
          >
            + Add a product
          </Link>
          <form action={signOut}>
            <button className="rounded-lg border border-ink/20 px-5 py-4 text-lg">Sign out</button>
          </form>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-16 text-center text-lg text-stone">
          No products yet. Tap <strong>+ Add a product</strong> to add your first one.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map(({ product, waiting }) => {
            const stock = totalStock(product.product_sizes);
            const visible = product.status === "active";
            return (
              <li key={product.id} className="rounded-2xl border border-ink/10 p-4">
                <div className="flex gap-4">
                  <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg bg-sand">
                    <ProductImage
                      path={product.product_images[0]?.path}
                      alt={product.name}
                      sizes="96px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm uppercase tracking-wider text-stone">
                      {product.brand} · {product.department === "men" ? "Men" : "Women"} · {product.category}
                    </p>
                    <p className="truncate text-xl font-medium">{product.name}</p>
                    <p className="text-lg">{formatKES(product.price_kes)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StockBadge quantity={stock} />
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${
                          visible ? "bg-green-50 text-green-900" : "bg-sand text-stone"
                        }`}
                      >
                        {visible ? "Live in shop" : "Hidden"}
                      </span>
                      {waiting > 0 && (
                        <span className="rounded-full bg-gold/10 px-3 py-1 text-sm text-gold">
                          {waiting} waiting for restock
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-stone">
                      {product.product_sizes.map((s) => `${s.label}: ${s.stock}`).join(" · ")}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="rounded-lg bg-ink px-5 py-3 text-base text-ivory"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/admin/products/${product.id}/preview`}
                    className="rounded-lg border border-ink/20 px-4 py-3 text-base"
                  >
                    Preview
                  </Link>
                  <ProductActions id={product.id} name={product.name} visible={visible} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
