"use client";

import { useEffect, useState } from "react";
import { getBagDetails, type BagLine } from "@/app/actions/checkout";
import { useBag } from "@/lib/bag-store";

/** The bag from this browser, with live names, prices and stock from the shop. */
export function useBagDetails() {
  const items = useBag();
  const key = JSON.stringify(items);
  const [state, setState] = useState<{ key: string | null; lines: BagLine[]; failed: boolean }>({
    key: null,
    lines: [],
    failed: false,
  });

  useEffect(() => {
    let cancelled = false;
    getBagDetails(JSON.parse(key))
      .then((lines) => !cancelled && setState({ key, lines, failed: false }))
      .catch(() => !cancelled && setState({ key, lines: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const loading = state.key !== key;
  // While refreshing after a quantity change, keep showing the old lines.
  const lines = state.lines
    .map((l) => ({ ...l, quantity: items.find((i) => i.productId === l.productId && i.size === l.size)?.quantity ?? 0 }))
    .filter((l) => l.quantity > 0);
  const problems = lines.filter((l) => !l.available || l.stock < l.quantity);
  const total = lines.reduce((sum, l) => sum + l.priceKes * l.quantity, 0);
  return { items, lines, loading: loading && state.key === null, refreshing: loading, failed: state.failed, problems, total };
}
