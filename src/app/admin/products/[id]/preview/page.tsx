import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductView } from "@/components/ProductView";
import { getProductForAdmin } from "@/lib/admin-data";

export default function PreviewPage({ params }: PageProps<"/admin/products/[id]/preview">) {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading…</p>}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/admin/products/[id]/preview">["params"] }) {
  const { id } = await params;
  const product = await getProductForAdmin(id);
  if (!product) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gold/10 p-4 text-lg">
        <span>
          This is how shoppers see it.
          {product.status === "hidden" && <strong> It is hidden right now.</strong>}
        </span>
        <span className="flex gap-2">
          <Link href={`/admin/products/${product.id}/edit`} className="rounded-lg bg-ink px-5 py-3 text-ivory">
            Edit
          </Link>
          <Link href="/admin" className="rounded-lg border border-ink/20 px-5 py-3">
            Done
          </Link>
        </span>
      </div>
      <div className="-mx-4 mt-4 bg-ivory">
        <ProductView product={product} preview />
      </div>
    </>
  );
}
