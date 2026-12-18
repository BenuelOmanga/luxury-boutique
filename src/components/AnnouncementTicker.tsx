"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { id: string; message: string; link_path: string | null };

/** Shows one announcement at a time and slides to the next every few seconds. */
export function AnnouncementTicker({ items, seconds = 5 }: { items: Item[]; seconds?: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (items.length < 2 || paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), (reduce ? seconds * 2 : seconds) * 1000);
    return () => clearInterval(id);
  }, [items.length, paused, seconds]);

  return (
    <div
      className="relative h-12 overflow-hidden bg-wine text-[10px] leading-snug sm:h-9 sm:text-[11px] uppercase tracking-[0.2em] text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-live="polite"
    >
      {items.map((item, i) => {
        const offset = i === index ? "translate-y-0 opacity-100" : i === (index - 1 + items.length) % items.length ? "-translate-y-full opacity-0" : "translate-y-full opacity-0";
        const content = <span className="line-clamp-2 sm:line-clamp-1">{item.message}</span>;
        return (
          <div
            key={item.id}
            aria-hidden={i !== index}
            className={`absolute inset-0 flex items-center justify-center px-4 text-center transition-all duration-700 ease-out motion-reduce:transition-none ${offset}`}
          >
            {item.link_path ? (
              <Link href={item.link_path} tabIndex={i === index ? 0 : -1} className="underline-offset-4 hover:underline">
                {content}
              </Link>
            ) : (
              content
            )}
          </div>
        );
      })}
    </div>
  );
}
