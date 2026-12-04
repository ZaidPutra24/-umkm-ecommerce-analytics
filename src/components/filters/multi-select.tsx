"use client";

import { Check, ChevronDown, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface MultiSelectProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (value: string) => void;
  onClear: () => void;
  searchable?: boolean;
  optionLabel?: (value: string) => string;
  className?: string;
}

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  onClear,
  searchable = false,
  optionLabel,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const needle = query.trim().toLowerCase();
    return options.filter((option) =>
      (optionLabel ? optionLabel(option) : option).toLowerCase().includes(needle),
    );
  }, [options, optionLabel, query]);

  const summary =
    selected.length === 0
      ? "Semua"
      : selected.length === 1
        ? (optionLabel ? optionLabel(selected[0] ?? "") : selected[0])
        : `${selected.length} dipilih`;

  return (
    <div className={className}>
      <label className="mb-1 block text-[11px] font-medium text-slate-500">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-card px-2.5 text-left text-xs shadow-sm transition-colors focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20",
              selected.length > 0
                ? "border-primary/40 text-primary"
                : "border-border text-slate-600 hover:border-slate-300",
            )}
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span className="truncate">{summary}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-[260px] p-0" align="start">
          {searchable ? (
            <div className="border-b border-border p-2">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Cari ${label.toLowerCase()}…`}
                  className="h-8 pl-7 text-xs"
                  aria-label={`Cari ${label}`}
                />
              </div>
            </div>
          ) : null}
          <div className="flex items-center justify-between border-b border-border px-2.5 py-1.5">
            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
              {filtered.length} opsi
            </span>
            <button
              type="button"
              onClick={onClear}
              disabled={selected.length === 0}
              className="text-[11px] font-medium text-accent hover:underline disabled:cursor-not-allowed disabled:text-slate-300 disabled:no-underline"
            >
              Bersihkan
            </button>
          </div>
          <div
            className="max-h-[240px] overflow-y-auto scrollbar-thin p-1.5"
            role="listbox"
            aria-label={label}
            aria-multiselectable="true"
          >
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-slate-500">Tidak ada opsi.</p>
            ) : (
              filtered.map((option) => {
                const isSelected = selected.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => onChange(option)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors hover:bg-slate-50",
                      isSelected ? "text-primary" : "text-slate-600",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border",
                        isSelected
                          ? "border-primary bg-primary text-white"
                          : "border-slate-300 bg-white",
                      )}
                    >
                      {isSelected ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span className="truncate">
                      {optionLabel ? optionLabel(option) : option}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function FilterChip({
  label,
  value,
  onRemove,
}: {
  label: string;
  value: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-primary/20 bg-primary-soft py-0.5 pl-2.5 pr-1 text-[11px] text-primary">
      <span className="truncate">
        <span className="font-medium">{label}:</span> {value}
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus filter ${label}: ${value}`}
        className="rounded-full p-0.5 transition-colors hover:bg-primary/10"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
