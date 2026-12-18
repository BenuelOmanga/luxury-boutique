const kes = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 });

/** 18500 -> "KSh 18,500" */
export function formatKES(amount: number): string {
  return `KSh ${kes.format(Math.round(amount))}`;
}
