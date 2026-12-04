"use client";

import { Inbox, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFilters } from "@/lib/filters/filter-context";

export function NoResults() {
  const { reset, activeFilters } = useFilters();
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Inbox className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">Tidak ada transaksi yang cocok</p>
        <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
          Kombinasi filter aktif tidak menghasilkan baris. Longgarkan salah satu filter atau
          kembalikan ke seluruh data.
        </p>
      </div>
      {activeFilters.length > 0 ? (
        <Button variant="outline" size="sm" onClick={reset} className="gap-1.5">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset filter
        </Button>
      ) : null}
    </div>
  );
}
