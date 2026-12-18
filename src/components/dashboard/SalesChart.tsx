"use client";

import { useMemo, useState } from "react";

type Point = { bucket_start: string; revenue_kes: number; orders: number };

const W = 720;
const H = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 64 };
const LINE = "#7a2335"; // brand wine; one series, so no legend needed

const kes = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-KE", { notation: "compact", maximumFractionDigits: 1 });

function label(iso: string, bucket: string, long = false) {
  const d = new Date(iso);
  const opts: Intl.DateTimeFormatOptions =
    bucket === "hour"
      ? { hour: "numeric", timeZone: "Africa/Nairobi" }
      : bucket === "month"
        ? { month: long ? "long" : "short", year: long ? "numeric" : undefined, timeZone: "Africa/Nairobi" }
        : { day: "numeric", month: "short", timeZone: "Africa/Nairobi" };
  const text = d.toLocaleString("en-KE", opts);
  return bucket === "week" && long ? `Week of ${text}` : text;
}

/** A round step (1, 2, 2.5 or 5 × 10ⁿ) so the axis reads 0, 500K, 1M, 1.5M… */
function niceStep(rawMax: number, ticks = 4) {
  if (rawMax <= 0) return 250;
  const raw = rawMax / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

/** Revenue over time, with a hover crosshair and tooltip. */
export function SalesChart({ points, bucket }: { points: Point[]; bucket: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const step = useMemo(() => niceStep(Math.max(0, ...points.map((p) => p.revenue_kes))), [points]);
  const max = step * 4;
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  if (points.length === 0) return <p className="py-16 text-center text-stone">No sales in this period yet.</p>;

  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.revenue_kes)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 1, 2, 3, 4].map((t) => t * step);
  const every = Math.max(1, Math.ceil(points.length / 7));
  const h = hover !== null ? points[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none select-none"
        role="img"
        aria-label="Sales over time in Kenyan shillings"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - rect.left) / rect.width) * W;
          const i = Math.round(((px - PAD.left) / innerW) * (points.length - 1));
          setHover(Math.max(0, Math.min(points.length - 1, i)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#1a1714" strokeOpacity={t === 0 ? 0.3 : 0.08} />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a837a">
              {compact.format(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % every === 0 || i === points.length - 1 ? (
            <text key={p.bucket_start} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#8a837a">
              {label(p.bucket_start, bucket)}
            </text>
          ) : null,
        )}
        <path d={area} fill={LINE} fillOpacity={0.08} />
        <path d={line} fill="none" stroke={LINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {h && hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} stroke="#1a1714" strokeOpacity={0.25} />
            <circle cx={x(hover)} cy={y(h.revenue_kes)} r={5} fill={LINE} stroke="#fff" strokeWidth={2} />
          </g>
        )}
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm shadow-md"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            transform: `translateX(${hover > points.length / 2 ? "-105%" : "5%"})`,
          }}
        >
          <p className="text-xs text-stone">{label(h.bucket_start, bucket, true)}</p>
          <p className="font-medium">KSh {kes.format(h.revenue_kes)}</p>
          <p className="text-xs text-stone">{h.orders} {h.orders === 1 ? "order" : "orders"}</p>
        </div>
      )}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-stone">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-stone">
            <tr><th className="py-1 font-normal">Period</th><th className="py-1 text-right font-normal">Sales (KSh)</th><th className="py-1 text-right font-normal">Orders</th></tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.bucket_start} className="border-t border-ink/5">
                <td className="py-1">{label(p.bucket_start, bucket, true)}</td>
                <td className="py-1 text-right tabular-nums">{kes.format(p.revenue_kes)}</td>
                <td className="py-1 text-right tabular-nums">{p.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
