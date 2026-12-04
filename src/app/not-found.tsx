import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">404</p>
      <h1 className="text-xl font-semibold tracking-tight text-foreground">
        Halaman tidak ditemukan
      </h1>
      <p className="max-w-md text-sm leading-6 text-slate-500">
        Tautan yang Anda buka tidak tersedia pada dashboard UMKM E-Commerce Consumer Analytics.
      </p>
      <Link
        href="/overview"
        className="mt-1 inline-flex h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Kembali ke Overview
      </Link>
    </main>
  );
}
