import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";

export default function NewProductPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-lg text-stone">Loading…</p>}>
      <Guarded />
    </Suspense>
  );
}

async function Guarded() {
  await requireAdmin();
  return <ProductForm />;
}
