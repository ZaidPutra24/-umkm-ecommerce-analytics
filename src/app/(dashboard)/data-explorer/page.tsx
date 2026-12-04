"use client";

import { Database, Download, Search, Star, Wallet, X } from "lucide-react";
import { useMemo, useState } from "react";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { TransactionDrawer } from "@/components/tables/transaction-drawer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { summarize } from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import { exportExplorer } from "@/lib/export";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDecimal,
  formatNumber,
  formatPercent,
  formatTimestamp,
} from "@/lib/format";
import type { Transaction } from "@/types";
import { toast } from "sonner";

export default function DataExplorerPage() {
  const { filtered, effectiveFrom, effectiveTo } = useFilters();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Transaction | null>(null);

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return filtered;
    return filtered.filter((row) => row.id.toLowerCase().includes(needle));
  }, [filtered, query]);

  const summary = useMemo(() => summarize(searched), [searched]);

  const handleExport = () => {
    if (searched.length === 0) {
      toast.error("Tidak ada transaksi untuk diekspor.");
      return;
    }
    exportExplorer(searched, effectiveFrom, effectiveTo);
    toast.success(`${formatNumber(searched.length)} transaksi diekspor dengan 13 kolom.`);
  };

  const columns: DataTableColumn<Transaction>[] = [
    {
      key: "id",
      header: "transaksi_id",
      sortValue: (row) => row.id,
      render: (row) => <span className="font-mono text-[11px] text-slate-700">{row.id}</span>,
    },
    {
      key: "timestamp",
      header: "Timestamp",
      sortValue: (row) => row.timestamp,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{formatTimestamp(row.timestamp)}</span>,
    },
    {
      key: "category",
      header: "Kategori",
      sortValue: (row) => row.category,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{row.category}</span>,
    },
    {
      key: "platform",
      header: "Platform",
      sortValue: (row) => row.platform,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{row.platform}</span>,
    },
    {
      key: "seller",
      header: "Prov. penjual",
      sortValue: (row) => row.sellerProvince,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{row.sellerProvince}</span>,
    },
    {
      key: "buyer",
      header: "Prov. pembeli",
      sortValue: (row) => row.buyerProvince,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{row.buyerProvince}</span>,
    },
    {
      key: "gross",
      header: "Bruto",
      align: "right",
      sortValue: (row) => row.gross,
      render: (row) => (
        <span className="whitespace-nowrap text-[11px]">{formatCurrency(row.gross)}</span>
      ),
    },
    {
      key: "netto",
      header: "Neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => (
        <span className="whitespace-nowrap text-[11px] font-medium text-primary">
          {formatCurrency(row.netto)}
        </span>
      ),
    },
    {
      key: "payment",
      header: "Pembayaran",
      sortValue: (row) => row.payment,
      render: (row) => <span className="whitespace-nowrap text-[11px]">{row.payment}</span>,
    },
    {
      key: "duration",
      header: "Durasi",
      align: "right",
      sortValue: (row) => row.durationDays,
      render: (row) => (
        <span className="whitespace-nowrap text-[11px]">
          {formatDecimal(row.durationDays, 1)} hari
        </span>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      align: "right",
      sortValue: (row) => row.rating,
      render: (row) => (
        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px]">
          <Star className="h-3 w-3 text-warning" aria-hidden="true" />
          {formatNumber(row.rating)} / 5
        </span>
      ),
    },
    {
      key: "repeat",
      header: "Repeat",
      sortValue: (row) => row.repeatOrder,
      render: (row) => (
        <Badge variant={row.repeatOrder === "Ya" ? "success" : "muted"}>
          {row.repeatOrder === "Ya" ? "Ya" : "Tidak"}
        </Badge>
      ),
    },
    {
      key: "churn",
      header: "Risiko churn",
      sortValue: (row) => row.churnRisk,
      render: (row) => (
        <Badge
          variant={
            row.churnRisk === "Kritis"
              ? "danger"
              : row.churnRisk === "Tinggi"
                ? "warning"
                : row.churnRisk === "Sedang"
                  ? "outline"
                  : "success"
          }
        >
          {row.churnRisk}
        </Badge>
      ),
    },
  ];

  return (
    <DashboardPage
      title="Data Explorer"
      description="Telusuri 10.000 transaksi pada 13 kolom terpilih. Cari berdasarkan transaksi_id, urutkan kolom, atur jumlah baris, lalu ekspor hasil filter ke CSV."
      actions={
        <Button variant="outline" size="sm" onClick={handleExport} className="h-8 gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" />
          Ekspor hasil
        </Button>
      }
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner>
            Kolom teks ulasan, panjang ulasan, jumlah kata, penalaran konsumen, dan posterior
            confidence sengaja tidak diekspor. Ekspor hanya memuat 13 kolom operasional yang tampil di
            tabel ini.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Transaksi pada filter"
              value={formatNumber(filtered.length)}
              icon={Database}
              subtext={query ? `${formatNumber(searched.length)} cocok dengan pencarian` : "Seluruh hasil filter global"}
              definition={{
                formula: "COUNT(*) setelah filter global dan pencarian transaksi_id.",
                fields: "transaksi_id, filter global",
              }}
            />
            <KpiCard
              label="Nilai neto hasil"
              value={formatCompactCurrency(summary.netto)}
              icon={Wallet}
              tone="accent"
              subtext={formatCurrency(summary.netto)}
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) pada baris yang tampil setelah pencarian.",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba.",
              }}
            />
            <KpiCard
              label="Rata-rata rating"
              value={`${formatDecimal(summary.avgRating, 2)} / 5`}
              icon={Star}
              tone="warning"
              subtext={`Rating rendah ${formatPercent(summary.lowRatingRate)}`}
              definition={{
                formula: "AVG(rating_produk) pada baris hasil pencarian.",
                fields: "rating_produk",
              }}
            />
            <KpiCard
              label="Repeat order"
              value={formatPercent(summary.repeatRate)}
              icon={Database}
              tone="success"
              subtext="Level transaksi, bukan customer unik"
              definition={{
                formula: "COUNT(status_repeat_order = 'Ya') ÷ COUNT(*) pada baris hasil.",
                fields: "status_repeat_order",
              }}
            />
          </div>

          <div className="rounded-lg border border-border bg-card shadow-card">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex-1">
                <label htmlFor="transaksi-search" className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Cari transaksi_id
                </label>
                <div className="relative w-full max-w-md">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <Input
                    id="transaksi-search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Contoh: TRX_UMKM_2026_00001"
                    className="h-9 pl-8 pr-8 text-xs"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {query ? (
                    <button
                      type="button"
                      aria-label="Hapus pencarian"
                      onClick={() => setQuery("")}
                      className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Pencarian tidak peka huruf besar/kecil dan mencari sebagian ID.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <Badge variant="outline">13 kolom</Badge>
                <span>
                  Menampilkan <strong className="text-slate-700">{formatNumber(searched.length)}</strong> dari{" "}
                  {formatNumber(filtered.length)} baris terfilter
                </span>
              </div>
            </div>

            <DataTable
              columns={columns}
              rows={searched}
              getRowKey={(row) => row.id}
              onRowClick={(row) => setSelected(row)}
              initialSort={{ key: "timestamp", direction: "desc" }}
              paginated
              pageSize={25}
              pageSizeOptions={[25, 50, 100]}
              emptyMessage={
                query
                  ? `Tidak ada transaksi_id yang cocok dengan “${query}”.`
                  : "Tidak ada transaksi pada filter aktif."
              }
              footer={
                <p className="text-[11px] leading-4 text-slate-500">
                  Klik baris untuk melihat detail transaksi. Nilai bruto dan neto ditampilkan dalam
                  Rupiah; neto termasuk ongkir bersih dan bukan laba.
                </p>
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Nilai bruto hasil
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-foreground">
                {formatCompactCurrency(summary.gross)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Beban diskon agregat
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-foreground">
                {formatPercent(summary.discountBurden)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                (voucher + subsidi) ÷ bruto, bukan rata-rata rasio per baris
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Rata-rata durasi kirim
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-foreground">
                {formatDecimal(summary.avgDuration, 1)} hari
              </p>
            </div>
          </div>
        </>
      )}

      <TransactionDrawer
        transaction={selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </DashboardPage>
  );
}
