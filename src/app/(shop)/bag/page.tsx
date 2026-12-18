import type { Metadata } from "next";
import { BagView } from "@/components/checkout/BagView";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function BagPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <h1 className="font-display text-4xl sm:text-5xl">Your bag</h1>
      <div className="mt-8">
        <BagView />
      </div>
    </div>
  );
}
