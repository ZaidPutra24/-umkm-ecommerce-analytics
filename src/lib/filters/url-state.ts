import { addDays } from "date-fns";
import type { FilterState, Meta } from "@/types";
import { DEFAULT_FILTERS, applyFilters } from "@/lib/filters/apply";

export const MULTI_FILTER_KEYS = [
  "buyerProvinces",
  "sellerProvinces",
  "categories",
  "platforms",
  "genders",
  "ageGroups",
  "payments",
  "deliveryStatuses",
  "repeatOrders",
  "churnRisks",
] as const;

export type MultiFilterKey = (typeof MULTI_FILTER_KEYS)[number];

const URL_KEYS: Record<MultiFilterKey, string> = {
  buyerProvinces: "buyer",
  sellerProvinces: "seller",
  categories: "category",
  platforms: "platform",
  genders: "gender",
  ageGroups: "age",
  payments: "payment",
  deliveryStatuses: "delivery",
  repeatOrders: "repeat",
  churnRisks: "churn",
};

function shiftIso(iso: string, days: number): string {
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const day = Number(iso.slice(8, 10));
  return addDays(new Date(Date.UTC(year, month - 1, day)), days).toISOString().slice(0, 10);
}

export interface DatePreset {
  id: string;
  label: string;
  from: string;
  to: string;
}

export function buildDatePresets(meta: Meta | null): DatePreset[] {
  if (!meta) return [];
  const { dateMin, dateMax } = meta;
  return [
    { id: "all", label: "Seluruh data", from: dateMin, to: dateMax },
    { id: "last30", label: "30 hari terakhir", from: shiftIso(dateMax, -29), to: dateMax },
    { id: "last90", label: "90 hari terakhir", from: shiftIso(dateMax, -89), to: dateMax },
    { id: "last12m", label: "12 bulan terakhir", from: shiftIso(dateMax, -364), to: dateMax },
    { id: "2026", label: "Tahun 2026", from: "2026-01-01", to: dateMax },
    { id: "2025", label: "Tahun 2025", from: "2025-01-01", to: "2025-12-31" },
    { id: "2024", label: "Tahun 2024", from: dateMin, to: "2024-12-31" },
    {
      id: "lastMonth",
      label: "Bulan terakhir",
      from: `${dateMax.slice(0, 7)}-01`,
      to: dateMax,
    },
  ];
}

export function monthOptionsForYear(months: readonly string[], year: string): string[] {
  const monthNumbers = months
    .filter((month) => (year ? month.startsWith(year) : true))
    .map((month) => month.slice(5, 7));
  // Without a year selected the same month number repeats across years.
  // The option value is only the month number, so it must be deduplicated.
  return [...new Set(monthNumbers)].sort();
}

export function serializeFilters(filters: FilterState): string {
  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.year) params.set("year", filters.year);
  if (filters.month) params.set("month", filters.month);
  for (const key of MULTI_FILTER_KEYS) {
    const values = filters[key];
    if (values.length > 0) params.set(URL_KEYS[key], values.join(","));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

function readDate(params: URLSearchParams, key: string): string {
  const value = params.get(key) ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return "";
  }
  return value;
}

function readList(params: URLSearchParams, key: string): string[] {
  const raw = params.get(key);
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseFilters(search: string): FilterState {
  const params = new URLSearchParams(search);
  const year = params.get("year") ?? "";
  const month = params.get("month") ?? "";
  const filters: FilterState = {
    ...DEFAULT_FILTERS,
    from: readDate(params, "from"),
    to: readDate(params, "to"),
    year: /^\d{4}$/.test(year) ? year : "",
    month: /^\d{2}$/.test(month) ? month : "",
  };
  for (const key of MULTI_FILTER_KEYS) {
    filters[key] = readList(params, URL_KEYS[key]);
  }
  return filters;
}

export function clampDateRange(
  from: string,
  to: string,
  meta: Meta | null,
): { from: string; to: string } {
  if (!meta) return { from, to };
  let nextFrom = from;
  let nextTo = to;
  if (!nextFrom || nextFrom < meta.dateMin) nextFrom = meta.dateMin;
  else if (nextFrom > meta.dateMax) nextFrom = meta.dateMax;
  if (!nextTo || nextTo > meta.dateMax) nextTo = meta.dateMax;
  else if (nextTo < meta.dateMin) nextTo = meta.dateMin;
  if (nextFrom > nextTo) {
    const swap = nextFrom;
    nextFrom = nextTo;
    nextTo = swap;
  }
  return { from: nextFrom, to: nextTo };
}

export function filterRows(rows: Parameters<typeof applyFilters>[0], filters: FilterState) {
  return applyFilters(rows, filters);
}
