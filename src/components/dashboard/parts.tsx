import { formatKES } from "@/lib/format";

export function Delta({ value, suffix = "vs previous period" }: { value: number | null; suffix?: string }) {
  if (value === null) return <p className="text-sm text-stone">New: nothing to compare yet</p>;
  const up = value > 0.5;
  const down = value < -0.5;
  return (
    <p className="text-sm">
      <span className={up ? "text-green-800" : down ? "text-wine" : "text-stone"}>
        {up ? "▲" : down ? "▼" : "■"} {Math.abs(value).toFixed(0)}%
      </span>{" "}
      <span className="text-stone">{suffix}</span>
    </p>
  );
}

export function Tile({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5">
      <p className="text-sm text-stone">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">{value}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function Card({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-ink/10 bg-white p-5 ${className}`}>
      <h2 className="text-xl font-semibold">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Horizontal bars: one hue, value labels in text colour. */
export function BarList({ rows, empty = "No sales in this period." }: { rows: { label: string; value: number; note?: string }[]; empty?: string }) {
  if (rows.length === 0) return <p className="text-sm text-stone">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate">{r.label}</span>
            <span className="shrink-0 tabular-nums">{formatKES(r.value)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-sand">
            <div className="h-2 rounded-full bg-wine" style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
          </div>
          {r.note && <p className="mt-0.5 text-xs text-stone">{r.note}</p>}
        </li>
      ))}
    </ul>
  );
}
