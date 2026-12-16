const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 2,
});

const wholeCurrencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  maximumFractionDigits: 0,
});

/**
 * Formats a Thai Baht amount cleanly (drops .00 when exact integer, keeps decimals when present).
 */
export function formatCurrency(value: number): string {
  if (Number.isInteger(value)) {
    return wholeCurrencyFormatter.format(value);
  }
  return currencyFormatter.format(value);
}

/**
 * Formats axis values compactly in Thai Baht (e.g. ฿0, ฿200k, ฿1.0M).
 */
export function formatCompactCurrency(value: number): string {
  if (value === 0) return "฿0";
  if (Math.abs(value) >= 1_000_000) {
    return `฿${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `฿${Math.round(value / 1_000)}k`;
  }
  return `฿${Math.round(value)}`;
}

/**
 * Formats percentage growth with + prefix.
 */
export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}%`;
}

/**
 * Formats ISO date string for display in Saved Plans and Detail header.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
