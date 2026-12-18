import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductForAdmin, getWaitingList } from "@/lib/admin-data";

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]/edit">) {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading…</p>}>
      <Edit params={params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: PageProps<"/admin/products/[id]/edit">["params"] }) {
  const { id } = await params;
  const [product, waiting] = await Promise.all([getProductForAdmin(id), getWaitingList(id)]);
  if (!product) notFound();
  return (
    <>
      <ProductForm product={product} />
      {waiting.length > 0 && (
        <section className="mt-12 rounded-2xl border border-ink/10 p-5">
          <h2 className="text-2xl font-medium">Waiting for restock ({waiting.length})</h2>
          <p className="mt-1 text-stone">
            These shoppers asked to be told when this is back. Only use their email for that.
          </p>
          <ul className="mt-4 divide-y divide-ink/10">
            {waiting.map((w) => (
              <li key={`${w.email}-${w.size_label}`} className="flex justify-between py-3 text-lg">
                <span className="break-all">{w.email}</span>
                <span className="text-stone">{w.size_label ? `Size ${w.size_label}` : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
