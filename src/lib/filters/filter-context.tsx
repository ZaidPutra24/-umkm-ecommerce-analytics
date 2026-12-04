"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useData } from "@/lib/data/data-provider";
import { applyFilters, DEFAULT_FILTERS } from "@/lib/filters/apply";
import {
  buildDatePresets,
  clampDateRange,
  monthOptionsForYear,
  parseFilters,
  serializeFilters,
  type DatePreset,
  type MultiFilterKey,
} from "@/lib/filters/url-state";
import {
  AGE_GROUPS,
  CHURN_ORDER,
  DELIVERY_STATUSES,
  GENDER_ORDER,
} from "@/lib/constants";
import type { FilterState, Transaction } from "@/types";

export interface FilterOptions {
  categories: string[];
  platforms: string[];
  payments: string[];
  buyerProvinces: string[];
  sellerProvinces: string[];
  genders: string[];
  ageGroups: string[];
  deliveryStatuses: string[];
  repeatOrders: string[];
  churnRisks: string[];
  years: string[];
}

export interface ActiveFilter {
  id: string;
  label: string;
  value: string;
  multiKey?: MultiFilterKey;
}

interface FilterContextValue {
  filters: FilterState;
  filtered: Transaction[];
  options: FilterOptions;
  presets: DatePreset[];
  activeFilters: ActiveFilter[];
  ready: boolean;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  toggleFilter: (key: MultiFilterKey, value: string) => void;
  selectOnly: (key: MultiFilterKey, value: string) => void;
  setDateRange: (from: string, to: string) => void;
  clearDate: () => void;
  applyPreset: (preset: DatePreset) => void;
  setYear: (year: string) => void;
  setMonth: (month: string) => void;
  reset: () => void;
  withFilters: (href: string) => string;
  effectiveFrom: string;
  effectiveTo: string;
  optionsForYear: string[];
}

const FilterContext = createContext<FilterContextValue | null>(null);

const MULTI_LABELS: Record<MultiFilterKey, string> = {
  buyerProvinces: "Provinsi pembeli",
  sellerProvinces: "Provinsi penjual",
  categories: "Kategori",
  platforms: "Platform",
  genders: "Gender",
  ageGroups: "Kelompok usia",
  payments: "Pembayaran",
  deliveryStatuses: "Status kirim",
  repeatOrders: "Repeat order",
  churnRisks: "Risiko churn",
};

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "id"));
}

export function FilterProvider({ children }: { children: ReactNode }) {
  const { rows, meta } = useData();
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [ready, setReady] = useState(false);

  // Read the shared URL once on mount. The provider sits in the dashboard layout,
  // so state survives client-side navigation between pages.
  useEffect(() => {
    const initial = parseFilters(window.location.search);
    setFilters(initial);
    setReady(true);
  }, []);

  // Clamp externally-provided dates to the dataset coverage.
  useEffect(() => {
    if (!meta) return;
    setFilters((previous) => {
      if (!previous.from && !previous.to) return previous;
      const clamped = clampDateRange(previous.from, previous.to, meta);
      if (clamped.from === previous.from && clamped.to === previous.to) return previous;
      return { ...previous, ...clamped };
    });
  }, [meta]);

  // Keep the URL shareable without adding history entries on every filter change.
  useEffect(() => {
    if (!ready) return;
    const query = serializeFilters(filters);
    window.history.replaceState(null, "", `${window.location.pathname}${query}`);
  }, [filters, ready]);

  const setFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((previous) => ({ ...previous, [key]: value }));
    },
    [],
  );

  const toggleFilter = useCallback((key: MultiFilterKey, value: string) => {
    setFilters((previous) => {
      const list = previous[key];
      const next = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      return { ...previous, [key]: next };
    });
  }, []);

  const selectOnly = useCallback((key: MultiFilterKey, value: string) => {
    setFilters((previous) => ({ ...previous, [key]: [value] }));
  }, []);

  const setDateRange = useCallback(
    (from: string, to: string) => {
      const clamped = clampDateRange(from, to, meta);
      setFilters((previous) => ({
        ...previous,
        from: clamped.from,
        to: clamped.to,
        year: "",
        month: "",
      }));
    },
    [meta],
  );

  const clearDate = useCallback(() => {
    setFilters((previous) => ({ ...previous, from: "", to: "", year: "", month: "" }));
  }, []);

  const applyPreset = useCallback((preset: DatePreset) => {
    setFilters((previous) => ({
      ...previous,
      from: preset.from,
      to: preset.to,
      year: "",
      month: "",
    }));
  }, []);

  const setYear = useCallback(
    (year: string) => {
      if (!meta) return;
      if (!year) {
        setFilters((previous) => ({
          ...previous,
          year: "",
          month: "",
          from: "",
          to: "",
        }));
        return;
      }
      const from = `${year}-01-01` < meta.dateMin ? meta.dateMin : `${year}-01-01`;
      const to = `${year}-12-31` > meta.dateMax ? meta.dateMax : `${year}-12-31`;
      setFilters((previous) => ({ ...previous, year, month: "", from, to }));
    },
    [meta],
  );

  const setMonth = useCallback(
    (month: string) => {
      if (!meta) return;
      const year = filters.year || meta.dateMax.slice(0, 4);
      if (!month) {
        setYear(year);
        return;
      }
      const daysInMonth = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
      const rawFrom = `${year}-${month}-01`;
      const rawTo = `${year}-${month}-${String(daysInMonth).padStart(2, "0")}`;
      const clamped = clampDateRange(rawFrom, rawTo, meta);
      setFilters((previous) => ({
        ...previous,
        year,
        month,
        from: clamped.from,
        to: clamped.to,
      }));
    },
    [filters.year, meta, setYear],
  );

  const reset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);

  const options = useMemo<FilterOptions>(() => {
    const years = uniqueSorted(rows.map((row) => String(row.year)));
    return {
      categories: uniqueSorted(rows.map((row) => row.category)),
      platforms: uniqueSorted(rows.map((row) => row.platform)),
      payments: uniqueSorted(rows.map((row) => row.payment)),
      buyerProvinces: uniqueSorted(rows.map((row) => row.buyerProvince)),
      sellerProvinces: uniqueSorted(rows.map((row) => row.sellerProvince)),
      genders: GENDER_ORDER.filter((gender) => rows.some((row) => row.gender === gender)),
      ageGroups: AGE_GROUPS.map((group) => group.key),
      deliveryStatuses: [...DELIVERY_STATUSES],
      repeatOrders: ["Ya", "Tidak"],
      churnRisks: [...CHURN_ORDER],
      years,
    };
  }, [rows]);

  const optionsForYear = useMemo(() => {
    if (!meta) return [];
    return monthOptionsForYear(meta.months, filters.year);
  }, [meta, filters.year]);

  const presets = useMemo(() => buildDatePresets(meta), [meta]);

  const effectiveFrom = filters.from || meta?.dateMin || "";
  const effectiveTo = filters.to || meta?.dateMax || "";

  const activeFilters = useMemo<ActiveFilter[]>(() => {
    const list: ActiveFilter[] = [];
    if (filters.from || filters.to) {
      list.push({
        id: "date",
        label: "Periode",
        value: `${effectiveFrom} → ${effectiveTo}`,
      });
    }
    (Object.keys(MULTI_LABELS) as MultiFilterKey[]).forEach((key) => {
      for (const value of filters[key]) {
        list.push({
          id: `${key}:${value}`,
          label: MULTI_LABELS[key],
          value,
          multiKey: key,
        });
      }
    });
    return list;
  }, [filters, effectiveFrom, effectiveTo]);

  const withFilters = useCallback(
    (href: string) => `${href}${serializeFilters(filters)}`,
    [filters],
  );

  const value = useMemo<FilterContextValue>(
    () => ({
      filters,
      filtered,
      options,
      presets,
      activeFilters,
      ready,
      setFilter,
      toggleFilter,
      selectOnly,
      setDateRange,
      clearDate,
      applyPreset,
      setYear,
      setMonth,
      reset,
      withFilters,
      effectiveFrom,
      effectiveTo,
      optionsForYear,
    }),
    [
      filters,
      filtered,
      options,
      presets,
      activeFilters,
      ready,
      setFilter,
      toggleFilter,
      selectOnly,
      setDateRange,
      clearDate,
      applyPreset,
      setYear,
      setMonth,
      reset,
      withFilters,
      effectiveFrom,
      effectiveTo,
      optionsForYear,
    ],
  );

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>;
}

export function useFilters(): FilterContextValue {
  const context = useContext(FilterContext);
  if (!context) throw new Error("useFilters harus dipakai di dalam FilterProvider");
  return context;
}

export function useFilteredRows(): Transaction[] {
  return useFilters().filtered;
}
