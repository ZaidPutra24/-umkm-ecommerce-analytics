"use client";

import { Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Topbar } from "@/components/layout/topbar";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/data-provider";
import { cn } from "@/lib/utils";

function DataGate({ children }: { children: ReactNode }) {
  const { loading, error, reload, rows } = useData();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
        <p className="text-sm text-slate-500">Memuat 10.000 transaksi…</p>
        <p className="text-xs text-slate-500">Parsing payload sekali, lalu analitik berjalan di browser.</p>
      </div>
    );
  }

  if (error || rows.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-soft text-danger">
          <TriangleAlert className="h-5 w-5" />
        </span>
        <p className="text-sm font-semibold text-foreground">Dataset gagal dimuat</p>
        <p className="max-w-sm text-xs leading-5 text-slate-500">
          {error ?? "Payload transaksi kosong."}
        </p>
        <Button variant="outline" size="sm" onClick={reload} className="mt-1 gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Coba lagi
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      const stored = window.localStorage.getItem("umkm.sidebar.collapsed");
      if (stored === "1") setCollapsed(true);
    } catch {
      // Storage can be unavailable in private mode; the default layout still works.
    }
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsed((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem("umkm.sidebar.collapsed", next ? "1" : "0");
      } catch {
        // Ignore persistence failures.
      }
      return next;
    });
  }, []);

  return (
    <DataGate>
      <div className="min-h-screen bg-background">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
        />
        <div
          className={cn(
            "flex min-h-screen flex-col transition-[padding] duration-200",
            collapsed ? "md:pl-[76px]" : "md:pl-[264px]",
          )}
        >
          <Topbar onOpenMobile={() => setMobileOpen(true)} />
          <main className="mx-auto w-full max-w-[1560px] flex-1 px-4 py-5 md:px-6 md:py-6">
            {children}
          </main>
          <footer className="border-t border-border px-4 py-4 text-[11px] leading-5 text-slate-500 md:px-6">
            <div className="mx-auto flex max-w-[1560px] flex-col justify-between gap-1 sm:flex-row">
              <span>
                UMKM E-Commerce Consumer Analytics · snapshot historis, bukan data real-time.
              </span>
              <span>Nilai neto termasuk ongkir bersih; bukan laba.</span>
            </div>
          </footer>
        </div>
      </div>
    </DataGate>
  );
}
