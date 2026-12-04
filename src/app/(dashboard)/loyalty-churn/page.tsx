"use client";

import {
  Gauge,
  HeartHandshake,
  Repeat2,
  Star,
  TriangleAlert,
  Truck,
  UserMinus,
} from "lucide-react";
import { useMemo } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import {
  boxplotBy,
  groupStats,
  loyaltyHistogram,
  matrixOf,
  ratingDistribution,
  summarize,
} from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import {
  AGE_GROUPS,
  CHURN_COLORS,
  CHURN_ORDER,
  DELIVERY_STATUSES,
  RATING_COLORS,
} from "@/lib/constants";
import { CHART_COLORS } from "@/lib/charts/theme";
import {
  boxplotOption,
  categoryBarOption,
  donutOption,
  heatmapOption,
} from "@/lib/charts/builders";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDecimal,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { GroupRow } from "@/types";

const AGE_KEYS = AGE_GROUPS.map((group) => group.key);

export default function LoyaltyChurnPage() {
  const { filtered, toggleFilter } = useFilters();

  const summary = useMemo(() => summarize(filtered), [filtered]);
  const churnStats = useMemo<GroupRow[]>(() => {
    const stats = groupStats(filtered, (row) => row.churnRisk);
    return CHURN_ORDER.map((key) => stats.find((item) => item.key === key)).filter(
      (item): item is GroupRow => item !== undefined,
    );
  }, [filtered]);
  const loyaltyBins = useMemo(() => loyaltyHistogram(filtered), [filtered]);
  const loyaltyByChurn = useMemo(
    () =>
      boxplotBy(
        filtered,
        (row) => row.churnRisk,
        [...CHURN_ORDER],
        (row) => row.loyaltyScore,
      ),
    [filtered],
  );
  const platformStats = useMemo(
    () =>
      groupStats(filtered, (row) => row.platform).sort(
        (a, b) => b.repeatRate - a.repeatRate,
      ),
    [filtered],
  );
  const churnAge = useMemo(
    () =>
      matrixOf(
        filtered,
        (row) => row.ageGroup,
        (row) => row.churnRisk,
        AGE_KEYS,
        [...CHURN_ORDER],
      ),
    [filtered],
  );
  const churnDelivery = useMemo(
    () =>
      matrixOf(
        filtered,
        (row) => row.deliveryStatus,
        (row) => row.churnRisk,
        [...DELIVERY_STATUSES],
        [...CHURN_ORDER],
      ),
    [filtered],
  );
  const ratings = useMemo(() => ratingDistribution(filtered), [filtered]);
  const repeatRating = useMemo(() => {
    const repeat = [0, 0, 0, 0, 0];
    const notRepeat = [0, 0, 0, 0, 0];
    for (const row of filtered) {
      const index = Math.min(5, Math.max(1, Math.round(row.rating))) - 1;
      if (row.repeatOrder === "Ya") repeat[index] = (repeat[index] ?? 0) + 1;
      else notRepeat[index] = (notRepeat[index] ?? 0) + 1;
    }
    return { repeat, notRepeat };
  }, [filtered]);

  const churnColumns: DataTableColumn<GroupRow>[] = [
    { key: "churn", header: "Kategori churn", render: (row) => row.key },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "share",
      header: "Pangsa",
      align: "right",
      sortValue: (row) => row.countShare,
      render: (row) => formatPercent(row.countShare, 1),
    },
    {
      key: "loyalty",
      header: "Avg loyalitas",
      align: "right",
      sortValue: (row) => row.avgLoyalty,
      render: (row) => formatDecimal(row.avgLoyalty, 3),
    },
    {
      key: "rating",
      header: "Avg rating",
      align: "right",
      sortValue: (row) => row.avgRating,
      render: (row) => formatDecimal(row.avgRating, 2),
    },
    {
      key: "repeat",
      header: "Repeat",
      align: "right",
      sortValue: (row) => row.repeatRate,
      render: (row) => formatPercent(row.repeatRate, 1),
    },
    {
      key: "late",
      header: "Late rate",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
    {
      key: "netto",
      header: "Neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
  ];

  const boxColumns: DataTableColumn<{
    label: string;
    values: [number, number, number, number, number];
  }>[] = [
    { key: "label", header: "Kategori churn", render: (row) => row.label },
    {
      key: "min",
      header: "Min",
      align: "right",
      render: (row) => formatDecimal(row.values[0], 3),
    },
    {
      key: "q1",
      header: "Q1",
      align: "right",
      render: (row) => formatDecimal(row.values[1], 3),
    },
    {
      key: "median",
      header: "Median",
      align: "right",
      render: (row) => formatDecimal(row.values[2], 3),
    },
    {
      key: "q3",
      header: "Q3",
      align: "right",
      render: (row) => formatDecimal(row.values[3], 3),
    },
    {
      key: "max",
      header: "Maks",
      align: "right",
      render: (row) => formatDecimal(row.values[4], 3),
    },
  ];

  const platformColumns: DataTableColumn<GroupRow>[] = [
    { key: "platform", header: "Platform", render: (row) => row.key },
    {
      key: "repeat",
      header: "Repeat rate",
      align: "right",
      sortValue: (row) => row.repeatRate,
      render: (row) => formatPercent(row.repeatRate, 1),
    },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "loyalty",
      header: "Avg loyalitas",
      align: "right",
      sortValue: (row) => row.avgLoyalty,
      render: (row) => formatDecimal(row.avgLoyalty, 3),
    },
    {
      key: "churn",
      header: "High/critical churn",
      align: "right",
      sortValue: (row) => row.highChurnShare,
      render: (row) => formatPercent(row.highChurnShare, 1),
    },
  ];

  return (
    <DashboardPage
      title="Loyalty & Churn"
      description="Loyalitas, repeat order, kepuasan, dan kategori risiko churn. Semua kategori memakai field dataset apa adanya, bukan prediksi model."
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner tone="warning">
            <strong>Kategori churn bukan prediksi.</strong> Rendah, Sedang, Tinggi, dan Kritis
            adalah nilai field <code>kategori_risiko_churn</code> pada dataset. Skor loyalitas dan
            churn tidak dapat saling diturunkan karena rentangnya tumpang tindih; halaman ini
            menampilkan sebaran aktual, bukan hubungan sebab-akibat.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Rata-rata loyalitas"
              value={formatDecimal(summary.avgLoyalty, 3)}
              icon={HeartHandshake}
              tone="accent"
              subtext="Skor 0–1 dari field dataset"
              definition={{
                formula: "AVG(skor_loyalitas_pelanggan) sederhana per transaksi.",
                fields: "skor_loyalitas_pelanggan",
                note: "Tidak dihitung ulang atau dinormalisasi.",
              }}
            />
            <KpiCard
              label="Repeat order rate"
              value={formatPercent(summary.repeatRate)}
              icon={Repeat2}
              tone="success"
              subtext="Level transaksi, bukan customer unik"
              definition={{
                formula: "COUNT(status_repeat_order = 'Ya') ÷ COUNT(*).",
                fields: "status_repeat_order",
              }}
            />
            <KpiCard
              label="High/critical churn"
              value={formatPercent(summary.highChurnShare)}
              icon={UserMinus}
              tone="danger"
              subtext="Kategori Tinggi + Kritis"
              definition={{
                formula:
                  "(COUNT(kategori_risiko_churn = 'Tinggi') + COUNT('Kritis')) ÷ COUNT(*).",
                fields: "kategori_risiko_churn",
                note: "Kategori dataset, bukan prediksi.",
              }}
            />
            <KpiCard
              label="Rata-rata rating"
              value={`${formatDecimal(summary.avgRating, 2)} / 5`}
              icon={Star}
              tone="warning"
              subtext="Simple average per transaksi"
              definition={{
                formula: "AVG(rating_produk).",
                fields: "rating_produk",
              }}
            />
            <KpiCard
              label="Rating rendah (1–2)"
              value={formatPercent(summary.lowRatingRate)}
              icon={TriangleAlert}
              tone="warning"
              subtext="Pangsa transaksi rating 1 atau 2"
              definition={{
                formula: "COUNT(rating_produk ≤ 2) ÷ COUNT(*).",
                fields: "rating_produk",
              }}
            />
            <KpiCard
              label="Late delivery rate"
              value={formatPercent(summary.lateRate)}
              icon={Truck}
              tone="danger"
              subtext={`Kritis ${formatPercent(summary.criticalLateRate)}`}
              definition={{
                formula: "COUNT(status ≠ 'Tepat Waktu') ÷ COUNT(*).",
                fields: "status_keterlambatan_pengiriman",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              title="Komposisi kategori churn"
              description="Pangsa transaksi pada empat kategori risiko churn dataset."
              option={donutOption({
                data: churnStats.map((item) => ({ name: item.key, value: item.count })),
                colors: CHURN_COLORS,
                centerValue: formatNumber(summary.count),
                centerLabel: "transaksi",
                valueFormatter: formatNumber,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("churnRisks", event.name);
              }}
              table={
                <DataTable
                  columns={churnColumns.slice(0, 3)}
                  rows={churnStats}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer="Klik irisan untuk memfilter kategori churn."
            />

            <ChartCard
              className="xl:col-span-2"
              title="Distribusi skor loyalitas"
              description="Jumlah transaksi per interval 0,1 skor loyalitas, dipisah menurut status repeat order."
              option={categoryBarOption({
                categories: loyaltyBins.map((bin) => bin.label),
                series: [
                  {
                    name: "Repeat order",
                    data: loyaltyBins.map((bin) => bin.repeat),
                    color: CHART_COLORS.emerald,
                  },
                  {
                    name: "Bukan repeat",
                    data: loyaltyBins.map((bin) => bin.notRepeat),
                    color: "#94A3B8",
                  },
                ],
                stacked: true,
                valueFormatter: formatNumber,
                rotateLabels: 30,
              })}
              height={300}
              table={
                <DataTable
                  columns={[
                    { key: "bin", header: "Interval skor", render: (bin) => bin.label },
                    {
                      key: "repeat",
                      header: "Repeat",
                      align: "right",
                      render: (bin) => formatNumber(bin.repeat),
                    },
                    {
                      key: "notRepeat",
                      header: "Bukan repeat",
                      align: "right",
                      render: (bin) => formatNumber(bin.notRepeat),
                    },
                    {
                      key: "total",
                      header: "Total",
                      align: "right",
                      render: (bin) => formatNumber(bin.total),
                    },
                  ]}
                  rows={loyaltyBins}
                  getRowKey={(bin) => bin.label}
                  dense
                />
              }
              footer="Batang bertumpuk menunjukkan komposisi repeat dan bukan repeat pada setiap interval."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Sebaran loyalitas per kategori churn"
              description="Boxplot skor loyalitas tiap kategori churn; kotak = Q1–Q3, garis tengah = median."
              option={boxplotOption({
                categories: loyaltyByChurn.categories,
                data: loyaltyByChurn.data,
                color: CHART_COLORS.violet,
                valueFormatter: (value) => formatDecimal(value, 3),
              })}
              height={320}
              table={
                <DataTable
                  columns={boxColumns}
                  rows={loyaltyByChurn.categories.map((label, index) => ({
                    label,
                    values: loyaltyByChurn.data[index] ?? [0, 0, 0, 0, 0],
                  }))}
                  getRowKey={(row) => row.label}
                  dense
                />
              }
              footer="Rentang loyalitas antarkategori saling tumpang tindih; churn tidak boleh diturunkan dari loyalitas."
            />

            <ChartCard
              title="Repeat order rate per platform"
              description="Pangsa transaksi repeat order pada setiap platform e-commerce."
              option={categoryBarOption({
                categories: platformStats.map((item) => item.key),
                series: [
                  {
                    name: "Repeat rate",
                    data: platformStats.map((item) => item.repeatRate * 100),
                    color: CHART_COLORS.teal,
                  },
                ],
                horizontal: true,
                valueFormatter: (value) => formatPercent(value / 100, 1),
                showLabels: true,
                categoryLabelWidth: 150,
              })}
              height={320}
              onPointClick={(event) => {
                if (event.name) toggleFilter("platforms", event.name);
              }}
              table={
                <DataTable
                  columns={platformColumns}
                  rows={platformStats}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer="Klik batang untuk memfilter platform. Repeat order adalah flag transaksi."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Komposisi churn per kelompok usia"
              description="Komposisi 100% kategori churn pada Gen Z, Milenial, dan Gen X."
              option={categoryBarOption({
                categories: AGE_KEYS,
                series: CHURN_ORDER.map((churn, churnIndex) => ({
                  name: churn,
                  data: AGE_KEYS.map(
                    (_, ageIndex) =>
                      churnAge.data[churnIndex * AGE_KEYS.length + ageIndex]?.[2] ?? 0,
                  ),
                  color: CHURN_COLORS[churn],
                })),
                horizontal: true,
                stacked: true,
                percentStack: true,
                valueFormatter: formatNumber,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("ageGroups", event.name);
                if (event.seriesName) toggleFilter("churnRisks", event.seriesName);
              }}
              table={
                <DataTable
                  columns={[
                    { key: "age", header: "Kelompok usia", render: (row: { age: string }) => row.age },
                    ...CHURN_ORDER.map((churn, churnIndex) => ({
                      key: churn,
                      header: churn,
                      align: "right" as const,
                      render: (row: { values: number[] }) =>
                        formatNumber(row.values[churnIndex] ?? 0),
                    })),
                    {
                      key: "total",
                      header: "Total",
                      align: "right" as const,
                      render: (row: { total: number }) => formatNumber(row.total),
                    },
                  ]}
                  rows={AGE_KEYS.map((age, ageIndex) => {
                    const values = CHURN_ORDER.map(
                      (_, churnIndex) =>
                        churnAge.data[churnIndex * AGE_KEYS.length + ageIndex]?.[2] ?? 0,
                    );
                    return {
                      age,
                      values,
                      total: values.reduce((sum, value) => sum + value, 0),
                    };
                  })}
                  getRowKey={(row) => row.age}
                  dense
                />
              }
              footer="Klik segmen untuk memfilter kelompok usia sekaligus kategori churn."
            />

            <ChartCard
              title="Churn × status keterlambatan"
              description="Jumlah transaksi pada setiap kombinasi kategori churn dan status pengiriman."
              option={heatmapOption({
                xLabels: [...DELIVERY_STATUSES],
                yLabels: [...CHURN_ORDER],
                data: churnDelivery.data,
                max: churnDelivery.max,
                valueFormatter: formatNumber,
                colors: ["#F8FAFC", "#E2E8F0", "#CBD5E1", "#94A3B8", "#475569"],
                visualMapText: ["Sedikit", "Banyak"],
              })}
              height={300}
              table={
                <DataTable
                  columns={[
                    { key: "churn", header: "Kategori churn", render: (row: { churn: string }) => row.churn },
                    ...DELIVERY_STATUSES.map((status, statusIndex) => ({
                      key: status,
                      header: status,
                      align: "right" as const,
                      render: (row: { values: number[] }) =>
                        formatNumber(row.values[statusIndex] ?? 0),
                    })),
                  ]}
                  rows={CHURN_ORDER.map((churn, churnIndex) => ({
                    churn,
                    values: DELIVERY_STATUSES.map(
                      (_, statusIndex) =>
                        churnDelivery.data[
                          churnIndex * DELIVERY_STATUSES.length + statusIndex
                        ]?.[2] ?? 0,
                    ),
                  }))}
                  getRowKey={(row) => row.churn}
                  dense
                />
              }
              footer="Matriks deskriptif; bukan bukti bahwa keterlambatan menyebabkan churn."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Distribusi rating produk"
              description="Jumlah transaksi untuk setiap nilai rating 1–5 bintang."
              option={categoryBarOption({
                categories: ratings.map((rating) => `${rating.name} bintang`),
                series: [
                  {
                    name: "Transaksi",
                    data: ratings.map((rating) => rating.value),
                    color: CHART_COLORS.amber,
                  },
                ],
                valueFormatter: formatNumber,
                showLabels: true,
              })}
              height={300}
              table={
                <DataTable
                  columns={[
                    { key: "rating", header: "Rating", render: (rating) => `${rating.name} bintang` },
                    {
                      key: "count",
                      header: "Transaksi",
                      align: "right",
                      render: (rating) => formatNumber(rating.value),
                    },
                  ]}
                  rows={ratings}
                  getRowKey={(rating) => rating.name}
                  dense
                />
              }
              footer="Rating adalah nilai dataset; tidak diubah atau diprediksi."
            />

            <ChartCard
              title="Rating menurut status repeat order"
              description="Jumlah transaksi per nilai rating, dipisah menurut status repeat order."
              option={categoryBarOption({
                categories: ["1 bintang", "2 bintang", "3 bintang", "4 bintang", "5 bintang"],
                series: [
                  {
                    name: "Repeat order",
                    data: repeatRating.repeat,
                    color: CHART_COLORS.emerald,
                  },
                  {
                    name: "Bukan repeat",
                    data: repeatRating.notRepeat,
                    color: "#94A3B8",
                  },
                ],
                valueFormatter: formatNumber,
              })}
              height={300}
              table={
                <DataTable
                  columns={[
                    { key: "rating", header: "Rating", render: (row: { rating: string }) => row.rating },
                    {
                      key: "repeat",
                      header: "Repeat",
                      align: "right",
                      render: (row: { repeat: number }) => formatNumber(row.repeat),
                    },
                    {
                      key: "notRepeat",
                      header: "Bukan repeat",
                      align: "right",
                      render: (row: { notRepeat: number }) => formatNumber(row.notRepeat),
                    },
                  ]}
                  rows={["1 bintang", "2 bintang", "3 bintang", "4 bintang", "5 bintang"].map(
                    (rating, index) => ({
                      rating,
                      repeat: repeatRating.repeat[index] ?? 0,
                      notRepeat: repeatRating.notRepeat[index] ?? 0,
                    }),
                  )}
                  getRowKey={(row) => row.rating}
                  dense
                />
              }
              footer="Perbandingan deskriptif; bukan klaim bahwa repeat order menyebabkan rating lebih tinggi."
            />
          </div>

          <div>
            <div className="mb-2">
              <h2 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                Detail kategori churn
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Empat kategori dataset, lengkap dengan loyalitas, rating, repeat, keterlambatan, dan
                nilai neto pada filter aktif.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-card">
              <DataTable
                columns={churnColumns}
                rows={churnStats}
                getRowKey={(row) => row.key}
                initialSort={{ key: "count", direction: "desc" }}
                dense
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Total neto kategori rendah–kritis
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-foreground">
                {formatCompactCurrency(summary.netto)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">{formatCurrency(summary.netto)}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Rata-rata skor loyalitas
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-foreground">
                {formatDecimal(summary.avgLoyalty, 3)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">Skala 0–1, field dataset</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Churn tinggi + kritis
              </p>
              <p className="tnum mt-1 text-lg font-semibold text-danger">
                {formatPercent(summary.highChurnShare)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatNumber(Math.round(summary.highChurnShare * summary.count))} transaksi
              </p>
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-md border border-border bg-card px-3.5 py-2.5 text-[11px] leading-5 text-slate-500">
            <Gauge className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />
            Dataset tidak memiliki customer ID, sehingga repeat order dan churn tidak dapat
            diterjemahkan menjadi jumlah pelanggan unik, CLV, atau cohort retention.
          </p>
        </>
      )}
    </DashboardPage>
  );
}
