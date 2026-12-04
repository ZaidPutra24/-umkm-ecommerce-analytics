"use client";

import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { DateRangeFilter } from "@/components/filters/date-range-filter";
import { FilterBar } from "@/components/filters/filter-bar";
import { Button } from "@/components/ui/button";
import { useFilters } from "@/lib/filters/filter-context";

export function PageHeader({
  title,
  description,
  badge,
  actions,
}: {
  title: string;
  description: string;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  const { activeFilters, reset } = useFilters();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-[26px] md:leading-8">
              {title}
            </h1>
            {badge}
          </div>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-muted md:text-[13px]">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {actions}
          <DateRangeFilter />
          <Button
            variant="outline"
            size="icon"
            onClick={reset}
            disabled={activeFilters.length === 0}
            aria-label="Reset seluruh filter"
            title="Reset seluruh filter"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DashboardPage({
  title,
  description,
  badge,
  actions,
  children,
}: {
  title: string;
  description: string;
  badge?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4">
      <PageHeader title={title} description={description} badge={badge} actions={actions} />
      <FilterBar />
      {children}
    </div>
  );
}

export function PageBanner({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "warning";
}) {
  return (
    <div
      className={
        tone === "warning"
          ? "rounded-md border border-warning/20 bg-warning-soft px-3.5 py-2.5 text-[11px] leading-5 text-amber-800"
          : "rounded-md border border-accent/15 bg-accent-soft px-3.5 py-2.5 text-[11px] leading-5 text-blue-900"
      }
    >
      {children}
    </div>
  );
}
