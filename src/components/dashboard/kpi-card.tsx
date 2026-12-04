"use client";

import { Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface KpiDefinition {
  formula: string;
  fields: string;
  note?: string;
}

export interface KpiCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  subtext?: ReactNode;
  definition?: KpiDefinition;
  tone?: "default" | "success" | "warning" | "danger" | "accent";
  className?: string;
  onClick?: () => void;
}

const TONES: Record<NonNullable<KpiCardProps["tone"]>, string> = {
  default: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  subtext,
  definition,
  tone = "default",
  className,
  onClick,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-4 shadow-card transition-colors",
        onClick ? "cursor-pointer hover:border-slate-300" : "",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <div className="flex items-center gap-1.5">
          {definition ? (
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={`Definisi ${label}`}
                  className="rounded-full p-0.5 text-slate-300 transition-colors hover:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-72" align="end">
                <p className="text-xs font-semibold text-foreground">{label}</p>
                <p className="mt-1.5 text-[11px] leading-4 text-slate-600">{definition.formula}</p>
                <p className="mt-2 rounded bg-slate-50 px-2 py-1 font-mono text-[10px] leading-4 text-slate-500">
                  {definition.fields}
                </p>
                {definition.note ? (
                  <p className="mt-2 text-[11px] leading-4 text-slate-500">{definition.note}</p>
                ) : null}
              </PopoverContent>
            </Popover>
          ) : null}
          {Icon ? (
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md",
                TONES[tone],
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
          ) : null}
        </div>
      </div>
      <div>
        <p className="tnum text-[22px] font-semibold leading-7 tracking-tight text-foreground">
          {value}
        </p>
        {subtext ? (
          <div className="mt-1 text-[11px] leading-4 text-slate-500">{subtext}</div>
        ) : null}
      </div>
    </div>
  );
}
