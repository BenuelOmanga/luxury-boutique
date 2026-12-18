"use client";

import Link from "next/link";
import { bagCount, useBag } from "@/lib/bag-store";

export function BagLink() {
  const count = bagCount(useBag());
  return (
    <Link href="/bag" className="flex items-center gap-1 hover:text-wine" aria-label={`Shopping bag, ${count} items`}>
      Bag
      <span
        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] ${
          count > 0 ? "bg-wine text-ivory" : "border border-ink/20 text-stone"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}
