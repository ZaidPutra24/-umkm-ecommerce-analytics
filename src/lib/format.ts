import { MONTH_LABELS_ID } from "@/lib/constants";

const numberFormatter = new Intl.NumberFormat("id-ID");
const decimalFormatters = new Map<number, Intl.NumberFormat>();

function decimalFormatterFor(digits: number): Intl.NumberFormat {
  const existing = decimalFormatters.get(digits);
  if (existing) return existing;
  const formatter = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  decimalFormatters.set(digits, formatter);
  return formatter;
}

function isFiniteNumber(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return "—";
  return numberFormatter.format(Math.round(value));
}

export function formatDecimal(value: number | null | undefined, digits = 1): string {
  if (!isFiniteNumber(value)) return "—";
  const safeDigits = Math.max(0, Math.min(6, Math.trunc(digits)));
  return decimalFormatterFor(safeDigits).format(value);
}

export function formatCurrency(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return "—";
  return `Rp${numberFormatter.format(Math.round(value))}`;
}

export function formatCompactCurrency(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return "—";
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000_000) return `Rp${formatDecimal(value / 1_000_000_000_000, 2)} T`;
  if (abs >= 1_000_000_000) return `Rp${formatDecimal(value / 1_000_000_000, 2)} miliar`;
  if (abs >= 1_000_000) return `Rp${formatDecimal(value / 1_000_000, 2)} jt`;
  if (abs >= 1_000) return `Rp${formatDecimal(value / 1_000, 2)} rb`;
  return formatCurrency(value);
}

/** `value` is a fraction (0.4124) and is rendered as `41,24%`. */
export function formatPercent(value: number | null | undefined, digits = 2): string {
  if (!isFiniteNumber(value)) return "—";
  const factor = 10 ** digits;
  const rounded = Math.round(value * 100 * factor) / factor;
  return `${numberFormatter.format(rounded)}%`;
}

export function formatRating(value: number | null | undefined): string {
  if (!isFiniteNumber(value)) return "—";
  return `${formatDecimal(value, 2)} / 5`;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}/.test(dateString)) return "—";
  const year = Number(dateString.slice(0, 4));
  const month = Number(dateString.slice(5, 7));
  const day = Number(dateString.slice(8, 10));
  const label = MONTH_LABELS_ID[month - 1] ?? "—";
  return `${day} ${label} ${year}`;
}

export function formatDateShort(dateString: string): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(dateString)) return "—";
  const year = dateString.slice(2, 4);
  const month = Number(dateString.slice(5, 7));
  const day = Number(dateString.slice(8, 10));
  return `${day} ${MONTH_LABELS_ID[month - 1] ?? ""} '${year}`;
}

export function formatMonthKey(monthKey: string, short = false): string {
  if (!/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || "—";
  const year = Number(monthKey.slice(0, 4));
  const month = Number(monthKey.slice(5, 7));
  const label = MONTH_LABELS_ID[month - 1] ?? "—";
  return short ? `${label} '${String(year).slice(2)}` : `${label} ${year}`;
}

export function formatTimestamp(timestamp: string): string {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(timestamp)) return timestamp || "—";
  return `${formatDate(timestamp.slice(0, 10))}, ${timestamp.slice(11, 16)}`;
}

export function formatDay(dayOfWeek: number): string {
  return ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][dayOfWeek] ?? "—";
}
