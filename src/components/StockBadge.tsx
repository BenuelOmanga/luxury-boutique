import { stockBadge } from "@/lib/stock";

const toneClass = {
  in: "border-ink/15 text-ink/70",
  low: "border-wine/40 bg-wine/5 text-wine",
  out: "border-stone/30 bg-sand text-stone",
} as const;

export function StockBadge({ quantity, className = "" }: { quantity: number; className?: string }) {
  const badge = stockBadge(quantity);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] ${toneClass[badge.tone]} ${className}`}
    >
      {badge.label}
    </span>
  );
}
