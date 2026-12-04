"use client";

import type { EChartsOption } from "echarts";
import type { EChartsType } from "echarts/core";
import { BarChart3, Download, Inbox, Table2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { EChart, type ChartClickEvent } from "@/components/charts/echart";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ChartCardProps {
  title: string;
  description?: string;
  option: EChartsOption;
  table: ReactNode;
  height?: number;
  empty?: boolean;
  emptyMessage?: string;
  headerExtra?: ReactNode;
  footer?: ReactNode;
  onPointClick?: (event: ChartClickEvent) => void;
  className?: string;
  defaultView?: "chart" | "table";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ChartCard({
  title,
  description,
  option,
  table,
  height = 280,
  empty = false,
  emptyMessage = "Tidak ada data yang cocok dengan filter aktif.",
  headerExtra,
  footer,
  onPointClick,
  className,
  defaultView = "chart",
}: ChartCardProps) {
  const [view, setView] = useState<"chart" | "table">(defaultView);
  const chartRef = useRef<EChartsType | null>(null);

  const downloadPng = () => {
    const instance = chartRef.current;
    if (!instance) return;
    const url = instance.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#FFFFFF",
    });
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(title)}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  return (
    <section
      aria-label={title}
      className={cn(
        "flex flex-col rounded-lg border border-border bg-card shadow-card",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pb-2 pt-5">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-5 text-foreground">{title}</h3>
          {description ? (
            <p className="mt-0.5 max-w-prose text-xs leading-5 text-muted">{description}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {headerExtra}
          <div className="flex items-center rounded-md border border-border bg-slate-50 p-0.5">
            <button
              type="button"
              aria-label="Tampilkan grafik"
              title="Tampilkan grafik"
              aria-pressed={view === "chart"}
              onClick={() => setView("chart")}
              className={cn(
                "rounded p-1.5 transition-colors",
                view === "chart"
                  ? "bg-card text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-600",
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Tampilkan tabel"
              title="Tampilkan tabel"
              aria-pressed={view === "table"}
              onClick={() => setView("table")}
              className={cn(
                "rounded p-1.5 transition-colors",
                view === "table"
                  ? "bg-card text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-600",
              )}
            >
              <Table2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Unduh grafik ${title} sebagai PNG`}
            title="Unduh PNG"
            onClick={downloadPng}
            disabled={view !== "chart" || empty}
          >
            <Download className="h-3.5 w-3.5" />
          </Button>
        </div>
      </header>
      <div className="flex-1 px-3 pb-3">
        {empty ? (
          <EmptyState message={emptyMessage} height={height} />
        ) : view === "chart" ? (
          <EChart
            option={option}
            height={height}
            ariaLabel={`Grafik: ${title}`}
            chartRef={chartRef}
            onPointClick={onPointClick}
          />
        ) : (
          <div
            className="overflow-auto scrollbar-thin"
            style={{ maxHeight: height + 24 }}
          >
            {table}
          </div>
        )}
      </div>
      {footer ? (
        <div className="border-t border-border px-5 py-2.5 text-[11px] leading-4 text-slate-500">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

export function EmptyState({
  message,
  height,
}: {
  message: string;
  height?: number;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-slate-50/60 px-6 text-center"
      style={{ height: height ?? 200 }}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Inbox className="h-4 w-4" />
      </span>
      <p className="max-w-xs text-xs leading-5 text-slate-500">{message}</p>
    </div>
  );
}
