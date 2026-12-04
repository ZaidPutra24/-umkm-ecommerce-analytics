"use client";

import { ChevronLeft, ChevronRight, Database, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, NAV_ITEMS, navItemForPath } from "@/lib/navigation";
import { useFilters } from "@/lib/filters/filter-context";
import { useData } from "@/lib/data/data-provider";
import { APP_NAME, APP_SUBTITLE } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

function SidebarContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = navItemForPath(pathname);
  const { withFilters } = useFilters();
  const { meta } = useData();

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/15">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path d="M4 19V9m5 10V5m5 14v-7m5 7V8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold tracking-tight text-white">
              {APP_NAME}
            </p>
            <p className="truncate text-[10px] uppercase tracking-wider text-slate-400">
              {APP_SUBTITLE}
            </p>
          </div>
        ) : null}
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-4" aria-label="Navigasi utama">
        {NAV_GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-4 last:mb-0">
              {!collapsed ? (
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-300">
                  {group}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const isActive = item.href === active.href;
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={withFilters(item.href)}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                          isActive
                            ? "bg-white/10 font-medium text-white"
                            : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                          collapsed && "justify-center px-0",
                        )}
                      >
                        {isActive ? (
                          <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-accent" />
                        ) : null}
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed ? <span className="truncate">{item.label}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={cn("shrink-0 border-t border-white/10 p-3", collapsed && "px-2")}>
        <div
          className={cn(
            "rounded-md bg-white/5 p-2.5 ring-1 ring-white/10",
            collapsed && "flex justify-center p-2",
          )}
        >
          {collapsed ? (
            <Database className="h-4 w-4 text-slate-300" />
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-300">
                  Snapshot dataset
                </p>
              </div>
              <p className="mt-1 text-xs font-semibold text-white">
                {meta ? `${formatNumber(meta.rowCount)} transaksi` : "Memuat…"}
              </p>
              <p className="text-[10px] text-slate-300">
                {meta ? `${meta.dateMin} – ${meta.dateMax}` : "—"}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden bg-primary transition-[width] duration-200 md:flex md:flex-col",
          collapsed ? "w-[76px]" : "w-[264px]",
        )}
        aria-label="Bilah navigasi"
      >
        <SidebarContent collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border border-border bg-card text-slate-500 shadow-card transition-colors hover:text-primary md:flex"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </aside>

      <Sheet
        open={mobileOpen}
        onOpenChange={onMobileOpenChange}
        side="left"
        label="Navigasi"
        hideClose
        className="w-[280px] border-r-0 bg-primary p-0"
      >
        <div className="h-full pt-0">
          <SidebarContent collapsed={false} onNavigate={() => onMobileOpenChange(false)} />
        </div>
        <button
          type="button"
          onClick={() => onMobileOpenChange(false)}
          aria-label="Tutup navigasi"
          className="absolute right-3 top-3 rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </Sheet>
    </>
  );
}
