"use client";

import { Filter, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Sheet, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FilterChip, MultiSelect } from "@/components/filters/multi-select";
import { useFilters } from "@/lib/filters/filter-context";
import type { MultiFilterKey } from "@/lib/filters/url-state";
import { AGE_GROUPS, MONTH_LABELS_ID, PAYMENT_SHORT_LABELS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

interface FilterConfig {
  key: MultiFilterKey;
  label: string;
  searchable?: boolean;
  optionLabel?: (value: string) => string;
}

const CONFIGS: FilterConfig[] = [
  { key: "categories", label: "Kategori produk", searchable: true },
  { key: "platforms", label: "Platform", searchable: true },
  {
    key: "payments",
    label: "Metode pembayaran",
    optionLabel: (value) => PAYMENT_SHORT_LABELS[value] ?? value,
  },
  { key: "buyerProvinces", label: "Provinsi pembeli", searchable: true },
  { key: "sellerProvinces", label: "Provinsi penjual", searchable: true },
  { key: "ageGroups", label: "Kelompok usia" },
  { key: "genders", label: "Gender" },
  { key: "deliveryStatuses", label: "Status kirim" },
  { key: "repeatOrders", label: "Repeat order" },
  { key: "churnRisks", label: "Risiko churn" },
];

function FilterControls() {
  const {
    filters,
    options,
    optionsForYear,
    setFilter,
    toggleFilter,
    setYear,
    setMonth,
    effectiveFrom,
    effectiveTo,
  } = useFilters();

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      <div>
        <label
          htmlFor="filter-year"
          className="mb-1 block text-[11px] font-medium text-slate-500"
        >
          Tahun
        </label>
        <Select
          id="filter-year"
          value={filters.year}
          onChange={(event) => setYear(event.target.value)}
          className="text-xs"
        >
          <option value="">Semua tahun</option>
          {options.years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <label
          htmlFor="filter-month"
          className="mb-1 block text-[11px] font-medium text-slate-500"
        >
          Bulan
        </label>
        <Select
          id="filter-month"
          value={filters.month}
          onChange={(event) => setMonth(event.target.value)}
          className="text-xs"
          disabled={optionsForYear.length === 0}
        >
          <option value="">Semua bulan</option>
          {optionsForYear.map((month) => (
            <option key={month} value={month}>
              {MONTH_LABELS_ID[Number(month) - 1]}
            </option>
          ))}
        </Select>
      </div>
      {CONFIGS.map((config) => (
        <MultiSelect
          key={config.key}
          label={config.label}
          options={
            config.key === "ageGroups"
              ? AGE_GROUPS.map((group) => group.key)
              : options[config.key]
          }
          selected={filters[config.key]}
          onChange={(value) => toggleFilter(config.key, value)}
          onClear={() => setFilter(config.key, [])}
          searchable={config.searchable}
          optionLabel={config.optionLabel}
        />
      ))}
      <div>
        <span className="mb-1 block text-[11px] font-medium text-slate-500">
          Rentang kustom
        </span>
        <div className="flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-[11px] text-slate-500">
          <span className="truncate">{effectiveFrom}</span>
          <span className="text-slate-300">→</span>
          <span className="truncate">{effectiveTo}</span>
        </div>
      </div>
    </div>
  );
}

export function FilterBar() {
  const { activeFilters, reset, filtered, clearDate, toggleFilter } = useFilters();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <section
      aria-label="Filter global"
      className="rounded-lg border border-border bg-card p-3 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-primary-soft text-primary">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Filter global
          </h2>
          {activeFilters.length > 0 ? (
            <Badge variant="default">{activeFilters.length} aktif</Badge>
          ) : null}
          <span className="hidden text-[11px] text-slate-500 sm:inline">
            {formatNumber(filtered.length)} transaksi ditampilkan
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            disabled={activeFilters.length === 0}
            className="h-8 gap-1.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSheetOpen(true)}
            className="h-8 gap-1.5 text-xs md:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            Buka filter
          </Button>
        </div>
      </div>

      <div className="mt-3 hidden md:block">
        <FilterControls />
      </div>

      {activeFilters.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-2.5">
          {activeFilters.map((chip) => (
            <FilterChip
              key={chip.id}
              label={chip.label}
              value={chip.value}
              onRemove={() => {
                if (chip.multiKey) toggleFilter(chip.multiKey, chip.value);
                else clearDate();
              }}
            />
          ))}
        </div>
      ) : null}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} side="right" label="Filter global">
        <div className="flex-1 overflow-y-auto scrollbar-thin p-5 pt-6">
          <SheetTitle className="text-base font-semibold text-foreground">
            Filter global
          </SheetTitle>
          <SheetDescription className="mt-1 text-xs text-muted">
            Semua halaman memakai filter yang sama. Perubahan langsung diterapkan.
          </SheetDescription>
          <div className="mt-4">
            <FilterControls />
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={reset}
              disabled={activeFilters.length === 0}
            >
              Reset
            </Button>
            <Button className="flex-1" onClick={() => setSheetOpen(false)}>
              Selesai
            </Button>
          </div>
        </div>
      </Sheet>
    </section>
  );
}
