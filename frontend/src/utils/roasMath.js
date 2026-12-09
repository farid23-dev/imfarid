/** Pure helpers for the ROAS / break-even CPA calculator. */

export function parsePositive(value) {
  const n = Number.parseFloat(String(value).replace(/,/g, ""));
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export function clampMargin(percent) {
  const n = parsePositive(percent);
  if (n == null) return null;
  return Math.min(100, n);
}

/**
 * @param {{ aov: number|null, marginPct: number|null, spend: number|null, revenue: number|null }} input
 */
export function computeRoasMetrics({ aov, marginPct, spend, revenue }) {
  const margin = marginPct != null ? marginPct / 100 : null;

  const breakEvenCpa =
    aov != null && margin != null && margin > 0 ? aov * margin : null;

  const breakEvenRoas =
    margin != null && margin > 0 ? 1 / margin : null;

  const currentRoas =
    spend != null && spend > 0 && revenue != null ? revenue / spend : null;

  const estimatedProfit =
    revenue != null && margin != null && spend != null
      ? revenue * margin - spend
      : null;

  const targetRevenueAtSpend =
    spend != null && breakEvenRoas != null ? spend * breakEvenRoas : null;

  const revenueGap =
    targetRevenueAtSpend != null && revenue != null
      ? targetRevenueAtSpend - revenue
      : null;

  return {
    breakEvenCpa,
    breakEvenRoas,
    currentRoas,
    estimatedProfit,
    targetRevenueAtSpend,
    revenueGap,
    isAboveBreakEven:
      currentRoas != null && breakEvenRoas != null
        ? currentRoas >= breakEvenRoas
        : null,
  };
}

export function formatMoney(value, currency = "USD") {
  if (value == null || !Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: value >= 100 ? 0 : 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(value >= 100 ? 0 : 2)}`;
  }
}

export function formatRoas(value) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}x`;
}

export function formatPercent(value) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(0)}%`;
}
