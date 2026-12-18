"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { publicImageUrl } from "@/lib/env";
import { formatKES } from "@/lib/format";

type Slide = { slug: string; name: string; brand: string; priceKes: number; imagePath: string; category: string };

/**
 * The welcome-page showcase: one product at a time, moving to the next
 * every 10 seconds. Pauses while the shopper hovers, focuses or touches it,
 * and doesn't move by itself for people who turned off animations.
 */
export function HeroSlider({ slides, seconds = 10 }: { slides: Slide[]; seconds?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cycle, setCycle] = useState(0); // restarts the timer after a manual move
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback(
    (to: number) => {
      setIndex(((to % count) + count) % count);
      setCycle((c) => c + 1);
    },
    [count],
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), seconds * 1000);
    return () => clearTimeout(id);
  }, [index, paused, count, seconds, cycle]);

  if (count === 0) return null;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured pieces"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        setPaused(false);
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand shadow-xl sm:aspect-[5/6] max-h-[60vh] w-full lg:max-h-[70vh]">
        {slides.map((s, i) => (
          <Link
            key={s.slug}
            href={`/product/${s.slug}`}
            aria-hidden={i !== index}
            tabIndex={i === index ? 0 : -1}
            aria-label={`${s.brand} ${s.name}, ${formatKES(s.priceKes)}`}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
              i === index ? "z-10 opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <Image
              src={publicImageUrl(s.imagePath)}
              alt=""
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 45vw, 92vw"
              className={`object-cover transition-transform duration-[10000ms] ease-linear motion-reduce:transition-none ${
                i === index ? "scale-105" : "scale-100"
              }`}
            />
          </Link>
        ))}

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous piece"
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/80 text-lg shadow hover:bg-ivory">
              ‹
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next piece"
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-ivory/80 text-lg shadow hover:bg-ivory">
              ›
            </button>
          </>
        )}
      </div>

      <Caption slide={slides[index]} />

      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {slides.map((s, i) => (
            <button key={s.slug} type="button" onClick={() => go(i)} aria-label={`Show piece ${i + 1} of ${count}`}
              aria-current={i === index}
              className="group flex h-6 items-center">
              <span className={`block h-[3px] overflow-hidden rounded-full bg-ink/15 transition-all ${i === index ? "w-10" : "w-4 group-hover:bg-ink/40"}`}>
                {i === index && (
                  <span
                    key={`${index}-${cycle}-${paused}`}
                    className={`block h-full bg-wine ${paused ? "w-full" : "animate-[slide-progress_linear_forwards] motion-reduce:animate-none motion-reduce:w-full"}`}
                    style={{ animationDuration: `${seconds}s` }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Caption({ slide }: { slide: Slide }) {
  return (
    <Link href={`/product/${slide.slug}`} tabIndex={-1} aria-hidden="true"
      className="mt-4 flex items-end justify-between gap-4 border-b border-ink/10 pb-3">
      <span className="min-w-0">
        <span className="block text-[10px] uppercase tracking-[0.3em] text-gold">
          {slide.brand} · {slide.category}
        </span>
        <span className="mt-1 block truncate font-display text-2xl leading-tight">{slide.name}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm tabular-nums">{formatKES(slide.priceKes)}</span>
        <span className="text-[10px] uppercase tracking-[0.25em] text-wine underline underline-offset-4">Shop now</span>
      </span>
    </Link>
  );
}
