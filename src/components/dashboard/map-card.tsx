"use client";

import { Map as MapIcon, Table2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function MapCard({
  title,
  description,
  children,
  table,
  headerExtra,
  footer,
  height = 430,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  table: ReactNode;
  headerExtra?: ReactNode;
  footer?: ReactNode;
  height?: number;
  className?: string;
}) {
  const [view, setView] = useState<"map" | "table">("map");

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
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:shrink-0">
          {headerExtra}
          <div className="flex items-center rounded-md border border-border bg-slate-50 p-0.5">
            <button
              type="button"
              aria-label="Tampilkan peta"
              aria-pressed={view === "map"}
              onClick={() => setView("map")}
              className={cn(
                "rounded p-1.5 transition-colors",
                view === "map"
                  ? "bg-card text-primary shadow-sm"
                  : "text-slate-500 hover:text-slate-600",
              )}
            >
              <MapIcon className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Tampilkan tabel peta"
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
        </div>
      </header>
      <div className="flex-1 px-3 pb-3">
        {view === "map" ? (
          <div style={{ minHeight: height }}>{children}</div>
        ) : (
          <div className="overflow-auto scrollbar-thin" style={{ maxHeight: height }}>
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
