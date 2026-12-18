import Link from "next/link";
import { formatKES } from "@/lib/format";
import { totalStock } from "@/lib/stock";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { StockBadge } from "./StockBadge";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const cover = product.product_images[0]?.path;
  const stock = totalStock(product.product_sizes);
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-sand">
        <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <ProductImage
            path={cover}
            alt={`${product.brand} ${product.name}`}
            sizes="(min-width: 1024px) 24vw, 48vw"
            priority={priority}
          />
        </div>
        <div className="absolute left-3 top-3 rounded-full bg-ivory shadow-sm">
          <StockBadge quantity={stock} />
        </div>
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-[11px] uppercase tracking-[0.2em] text-stone">{product.brand}</p>
        <h3 className="font-display text-lg leading-snug sm:text-xl">{product.name}</h3>
        <p className="text-sm">{formatKES(product.price_kes)}</p>
      </div>
    </Link>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] bg-sand" />
          <div className="mt-4 h-3 w-20 bg-sand" />
          <div className="mt-2 h-5 w-40 bg-sand" />
        </div>
      ))}
    </div>
  );
}
