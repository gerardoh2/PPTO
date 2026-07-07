const currencyFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatCurrencyInput(amount: number): string {
  return formatCurrency(amount);
}

/** Convierte texto con formato colombiano ($ 1.234.567) a número. */
export function parseColombianAmount(value: string): number | null {
  const trimmed = value.replace(/\$/g, "").replace(/\s/g, "").trim();
  if (!trimmed) return null;

  let normalized = trimmed;

  if (normalized.includes(",")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else {
    normalized = normalized.replace(/\./g, "");
  }

  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;

  return amount;
}

export function parseAmount(value: string): number | null {
  return parseColombianAmount(value);
}

export const CATEGORY_COLORS = [
  "#ef4444",
  "#3b82f6",
  "#a855f7",
  "#f97316",
  "#22c55e",
  "#14b8a6",
  "#eab308",
  "#ec4899",
  "#6366f1",
  "#64748b",
] as const;

export function pickCategoryColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }

  return CATEGORY_COLORS[Math.abs(hash) % CATEGORY_COLORS.length];
}
