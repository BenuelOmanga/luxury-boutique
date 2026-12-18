import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductView } from "@/components/ProductView";
import { getLiveProductBySlug } from "@/lib/data";

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/product/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getLiveProductBySlug(slug);
  if (!product) notFound();
  return <ProductView product={product} />;
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl animate-pulse gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:py-16">
      <div className="aspect-[3/4] bg-sand" />
      <div className="space-y-4">
        <div className="h-3 w-24 bg-sand" />
        <div className="h-10 w-3/4 bg-sand" />
        <div className="h-5 w-32 bg-sand" />
      </div>
    </div>
  );
}
