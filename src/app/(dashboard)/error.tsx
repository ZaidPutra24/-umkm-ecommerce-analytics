"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-danger-soft text-danger">
        <TriangleAlert className="h-5 w-5" />
      </span>
      <h1 className="text-sm font-semibold text-foreground">Halaman gagal dirender</h1>
      <p className="max-w-md text-xs leading-5 text-slate-500">
        Terjadi kesalahan saat menampilkan analitik pada filter aktif. Data mentah tidak diubah;
        coba muat ulang halaman atau reset filter.
      </p>
      {error.digest ? (
        <p className="font-mono text-[10px] text-slate-500">digest: {error.digest}</p>
      ) : null}
      <Button variant="outline" size="sm" onClick={reset} className="mt-1 gap-1.5">
        <RefreshCw className="h-3.5 w-3.5" />
        Muat ulang
      </Button>
    </div>
  );
}
