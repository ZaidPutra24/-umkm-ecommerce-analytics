"use client";

import { BookOpen, Download, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { DataNotesSheet } from "@/components/dashboard/data-notes";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/data-provider";
import { useFilters } from "@/lib/filters/filter-context";
import { exportTransactions } from "@/lib/export";
import { navItemForPath } from "@/lib/navigation";
import { formatNumber } from "@/lib/format";
import { toast } from "sonner";

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const item = navItemForPath(pathname);
  const { meta } = useData();
  const { filtered, effectiveFrom, effectiveTo } = useFilters();

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error("Tidak ada transaksi untuk diekspor pada filter aktif.");
      return;
    }
    exportTransactions(filtered, effectiveFrom, effectiveTo);
    toast.success(`${formatNumber(filtered.length)} transaksi diekspor ke CSV.`);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            onClick={onOpenMobile}
            aria-label="Buka navigasi"
          >
            <Menu className="h-4 w-4" />
          </Button>
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex items-center gap-1.5 text-xs text-slate-500">
              <li className="hidden sm:block">Analytics</li>
              <li className="hidden text-slate-300 sm:block" aria-hidden="true">
                /
              </li>
              <li className="hidden md:block">{item.group}</li>
              <li className="hidden text-slate-300 md:block" aria-hidden="true">
                /
              </li>
              <li className="truncate font-medium text-slate-700" aria-current="page">
                {item.label}
              </li>
            </ol>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-slate-500 lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            {meta ? `${formatNumber(meta.rowCount)} baris · snapshot` : "Memuat dataset…"}
          </span>
          <DataNotesSheet
            trigger={
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs">
                <BookOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Catatan data</span>
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="h-8 gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ekspor CSV</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
