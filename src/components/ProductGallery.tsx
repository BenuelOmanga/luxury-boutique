"use client";

import Image from "next/image";
import { useState } from "react";
import { publicImageUrl as url } from "@/lib/env";

export function ProductGallery({ paths, alt }: { paths: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  if (paths.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center bg-sand">
        <span className="font-display text-xl italic text-stone">Photo coming soon</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row">
      {paths.length > 1 && (
        <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col">
          {paths.map((p, i) => (
            <button
              key={p}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
              className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden bg-sand sm:w-full ${
                i === active ? "ring-1 ring-ink" : "opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={url(p)} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-sand">
        <Image
          src={url(paths[active])}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
