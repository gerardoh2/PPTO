import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export function parseMonthParam(value?: string | null): Date {
  if (value && /^\d{4}-\d{2}$/.test(value)) {
    return parseISO(`${value}-01`);
  }

  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export function toMonthKey(date: Date): string {
  return format(date, "yyyy-MM");
}

export function toMonthDate(date: Date): string {
  return format(date, "yyyy-MM-01");
}

export function formatMonthLabel(date: Date): string {
  return format(date, "MMMM yyyy", { locale: es });
}

export function formatShortDate(value: string): string {
  return format(parseISO(value), "dd MMM yyyy", { locale: es });
}
