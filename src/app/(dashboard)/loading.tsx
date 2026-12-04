export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <div className="h-5 w-52 rounded bg-slate-200/80" />
        <div className="h-3 w-full max-w-xl rounded bg-slate-200/60" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-lg border border-border bg-card p-4 shadow-card">
            <div className="h-2.5 w-24 rounded bg-slate-200/70" />
            <div className="mt-3 h-5 w-28 rounded bg-slate-200" />
            <div className="mt-2 h-2.5 w-20 rounded bg-slate-200/60" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="h-[320px] rounded-lg border border-border bg-card shadow-card" />
        <div className="h-[320px] rounded-lg border border-border bg-card shadow-card xl:col-span-2" />
      </div>
      <span className="sr-only">Memuat halaman dashboard…</span>
    </div>
  );
}
