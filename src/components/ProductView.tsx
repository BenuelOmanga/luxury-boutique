import { formatKES } from "@/lib/format";
import { ContactLink, whatsappUrl } from "./Contact";
import type { Product } from "@/lib/types";
import { ProductGallery } from "./ProductGallery";
import { ProductPurchase } from "./ProductPurchase";

/** The product page layout. Used by the shop and by the owner's preview. */
export function ProductView({ product, preview = false }: { product: Product; preview?: boolean }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:py-16">
      <ProductGallery
        alt={`${product.brand} ${product.name}`}
        paths={product.product_images.map((i) => i.path)}
      />
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-[11px] uppercase tracking-[0.3em] text-gold">
          {product.brand} <span className="text-stone">· {product.department === "men" ? "Men" : "Women"} · {product.category}</span>
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
        <p className="mt-4 text-lg">{formatKES(product.price_kes)}</p>
        <ProductPurchase
          productId={product.id}
          sizes={product.product_sizes.map((s) => ({ label: s.label, stock: s.stock }))}
          preview={preview}
        />
        <p className="mt-6 text-sm text-stone">
          Questions about fit?{" "}
          <ContactLink
            href={whatsappUrl(`Hello Red Lady, I have a question about the ${product.brand} ${product.name}.`)}
            className="text-ink underline underline-offset-4"
          >
            Ask a stylist on WhatsApp
          </ContactLink>
        </p>
        {product.description && (
          <div className="mt-10 border-t border-ink/10 pt-8">
            <h2 className="text-[11px] uppercase tracking-[0.25em] text-stone">Details</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink/80">
              {product.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
