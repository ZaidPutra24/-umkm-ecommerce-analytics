"use client";

import { CalendarRange, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useFilters } from "@/lib/filters/filter-context";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function DateRangeFilter() {
  const {
    filters,
    presets,
    effectiveFrom,
    effectiveTo,
    setDateRange,
    clearDate,
    applyPreset,
  } = useFilters();
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(effectiveFrom);
  const [draftTo, setDraftTo] = useState(effectiveTo);

  useEffect(() => {
    if (!open) return;
    setDraftFrom(effectiveFrom);
    setDraftTo(effectiveTo);
  }, [open, effectiveFrom, effectiveTo]);

  const isAll = !filters.from && !filters.to && !filters.year && !filters.month;
  const label = isAll
    ? "Seluruh periode"
    : `${formatDate(effectiveFrom)} – ${formatDate(effectiveTo)}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-9 justify-start gap-2 px-3 text-xs font-normal",
            !isAll && "border-primary/30 text-primary",
          )}
          aria-label="Pilih rentang tanggal"
        >
          <CalendarRange className="h-3.5 w-3.5" />
          <span className="truncate">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[330px] p-3" align="end">
        <p className="text-xs font-semibold text-foreground">Rentang tanggal</p>
        <p className="mt-0.5 text-[11px] leading-4 text-slate-500">
          Preset dihitung dari tanggal terakhir dataset, bukan hari ini.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {presets.map((preset) => {
            const active = filters.from === preset.from && filters.to === preset.to;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  applyPreset(preset);
                  setOpen(false);
                }}
                className={cn(
                  "flex items-center justify-between rounded-md border px-2 py-1.5 text-left text-[11px] transition-colors",
                  active
                    ? "border-primary/30 bg-primary-soft text-primary"
                    : "border-border bg-card text-slate-600 hover:bg-slate-50",
                )}
              >
                {preset.label}
                {active ? <Check className="h-3 w-3" /> : null}
              </button>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
          <div>
            <label htmlFor="date-from" className="mb-1 block text-[11px] text-slate-500">
              Dari
            </label>
            <input
              id="date-from"
              type="date"
              value={draftFrom}
              onChange={(event) => setDraftFrom(event.target.value)}
              className="h-8 w-full rounded-md border border-border px-2 text-xs text-slate-700 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>
          <div>
            <label htmlFor="date-to" className="mb-1 block text-[11px] text-slate-500">
              Sampai
            </label>
            <input
              id="date-to"
              type="date"
              value={draftTo}
              onChange={(event) => setDraftTo(event.target.value)}
              className="h-8 w-full rounded-md border border-border px-2 text-xs text-slate-700 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              clearDate();
              setOpen(false);
            }}
          >
            Seluruh data
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setDateRange(draftFrom, draftTo);
              setOpen(false);
            }}
          >
            Terapkan
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
