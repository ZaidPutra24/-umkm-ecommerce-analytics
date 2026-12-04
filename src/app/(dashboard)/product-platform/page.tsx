"use client";

import { BadgePercent, Layers, PackageSearch, ShoppingCart, Star, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import {
  groupStats,
  matrixOf,
  monthlyMultiSeries,
  ratingPlatformMatrix,
  summarize,
} from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import { PAYMENT_SHORT_LABELS } from "@/lib/constants";
import { CHART_COLORS } from "@/lib/charts/theme";
import {
  categoryBarOption,
  heatmapOption,
  lineOption,
  treemapOption,
} from "@/lib/charts/builders";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDecimal,
  formatMonthKey,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { GroupRow } from "@/types";

type Metric = "netto" | "count";

function matrixClick(value: unknown): { x: number; y: number } | null {
  if (!Array.isArray(value)) return null;
  const x = Number(value[0]);
  const y = Number(value[1]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
}

export default function ProductPlatformPage() {
  const { filtered, toggleFilter } = useFilters();
  const [heatmapMetric, setHeatmapMetric] = useState<Metric>("netto");
  const [trendMetric, setTrendMetric] = useState<Metric>("netto");

  const summary = useMemo(() => summarize(filtered), [filtered]);
  const categoryStats = useMemo(
    () => groupStats(filtered, (row) => row.category),
    [filtered],
  );
  const platformStats = useMemo(
    () => groupStats(filtered, (row) => row.platform),
    [filtered],
  );
  const paymentStats = useMemo(
    () => groupStats(filtered, (row) => row.payment),
    [filtered],
  );
  const categories = categoryStats.map((item) => item.key);
  const platforms = platformStats.map((item) => item.key);
  const payments = paymentStats.map((item) => item.key);

  const categoryPlatformMatrix = useMemo(
    () =>
      matrixOf(
        filtered,
        (row) => row.platform,
        (row) => row.category,
        platforms,
        categories,
        heatmapMetric === "netto" ? (row) => row.netto : () => 1,
      ),
    [filtered, platforms, categories, heatmapMetric],
  );

  const paymentPlatformMatrix = useMemo(
    () =>
      matrixOf(
        filtered,
        (row) => row.payment,
        (row) => row.platform,
        payments,
        platforms,
      ),
    [filtered, payments, platforms],
  );

  const trend = useMemo(
    () =>
      monthlyMultiSeries(
        filtered,
        (row) => row.platform,
        trendMetric === "netto" ? (row) => row.netto : () => 1,
      ),
    [filtered, trendMetric],
  );

  const platformShareSeries = [
    {
      name: "Pangsa neto",
      data: platformStats.map((item) => item.nettoShare * 100),
      color: CHART_COLORS.blue,
    },
    {
      name: "Pangsa transaksi",
      data: platformStats.map((item) => item.countShare * 100),
      color: CHART_COLORS.sky,
    },
  ];

  const ratingMatrix = useMemo(
    () => ratingPlatformMatrix(filtered, platforms),
    [filtered, platforms],
  );

  const topPlatform = platformStats[0];
  const topCategory = categoryStats[0];

  const categoryColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Kategori", render: (row) => row.key },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "netto",
      header: "Neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
    {
      key: "share",
      header: "Pangsa",
      align: "right",
      sortValue: (row) => row.nettoShare,
      render: (row) => formatPercent(row.nettoShare, 1),
    },
    {
      key: "aov",
      header: "AOV",
      align: "right",
      sortValue: (row) => row.aovNetto,
      render: (row) => formatCurrency(row.aovNetto),
    },
    {
      key: "rating",
      header: "Rating",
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
      header: "Late",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
    {
      key: "churn",
      header: "High/critical churn",
      align: "right",
      sortValue: (row) => row.highChurnShare,
      render: (row) => formatPercent(row.highChurnShare, 1),
    },
    {
      key: "burden",
      header: "Beban diskon",
      align: "right",
      sortValue: (row) => row.discountBurden,
      render: (row) => formatPercent(row.discountBurden, 1),
    },
  ];

  const platformColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Platform", render: (row) => row.key },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "netto",
      header: "Neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
    {
      key: "share",
      header: "Pangsa",
      align: "right",
      sortValue: (row) => row.nettoShare,
      render: (row) => formatPercent(row.nettoShare, 1),
    },
    {
      key: "aov",
      header: "AOV",
      align: "right",
      sortValue: (row) => row.aovNetto,
      render: (row) => formatCurrency(row.aovNetto),
    },
    {
      key: "rating",
      header: "Rating",
      align: "right",
      sortValue: (row) => row.avgRating,
      render: (row) => formatNumber(row.avgRating),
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
      header: "Late",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
    {
      key: "churn",
      header: "High/critical churn",
      align: "right",
      sortValue: (row) => row.highChurnShare,
      render: (row) => formatPercent(row.highChurnShare, 1),
    },
    {
      key: "burden",
      header: "Beban diskon",
      align: "right",
      sortValue: (row) => row.discountBurden,
      render: (row) => formatPercent(row.discountBurden, 1),
    },
  ];

  return (
    <DashboardPage
      title="Product & Platform"
      description="Membandingkan tujuh kategori produk dan lima platform e-commerce berdasarkan nilai, retensi, kepuasan, dan beban diskon."
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner>
            WhatsApp Business &amp; Instagram Shop adalah satu label gabungan pada dataset dan tidak
            dipecah. Klik batang, irisan, atau sel heatmap untuk memfilter kategori/platform terkait.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Platform neto teratas"
              value={topPlatform?.key ?? "—"}
              icon={PackageSearch}
              tone="accent"
              subtext={
                topPlatform
                  ? `${formatCompactCurrency(topPlatform.netto)} · ${formatPercent(topPlatform.nettoShare, 1)} dari neto`
                  : "—"
              }
              definition={{
                formula: "Platform dengan SUM(nilai_transaksi_netto_idr) terbesar.",
                fields: "platform_ecommerce, nilai_transaksi_netto_idr",
              }}
            />
            <KpiCard
              label="Nilai neto"
              value={formatCompactCurrency(summary.netto)}
              icon={ShoppingCart}
              subtext={formatCurrency(summary.netto)}
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) setelah filter global.",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba.",
              }}
            />
            <KpiCard
              label="AOV neto"
              value={formatCompactCurrency(summary.aovNetto)}
              icon={Layers}
              subtext="Per transaksi terfilter"
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) ÷ COUNT(*).",
                fields: "nilai_transaksi_netto_idr",
              }}
            />
            <KpiCard
              label="Repeat order rate"
              value={formatPercent(summary.repeatRate)}
              icon={BadgePercent}
              tone="success"
              subtext="Level transaksi"
              definition={{
                formula: "COUNT(status_repeat_order = 'Ya') ÷ COUNT(*).",
                fields: "status_repeat_order",
              }}
            />
            <KpiCard
              label="Late delivery rate"
              value={formatPercent(summary.lateRate)}
              icon={Truck}
              tone="warning"
              subtext={`Kritis ${formatPercent(summary.criticalLateRate)}`}
              definition={{
                formula: "COUNT(status ≠ 'Tepat Waktu') ÷ COUNT(*).",
                fields: "status_keterlambatan_pengiriman",
              }}
            />
            <KpiCard
              label="Rata-rata rating"
              value={formatNumber(summary.avgRating)}
              icon={Star}
              tone="warning"
              subtext={`${formatPercent(summary.lowRatingRate)} rating 1–2`}
              definition={{
                formula: "AVG(rating_produk) sederhana per transaksi.",
                fields: "rating_produk",
                note: "Rating terkait status pengiriman; lihat halaman logistik.",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Nilai neto per kategori"
              description="Tujuh kategori, diurutkan berdasarkan nilai neto terfilter."
              option={categoryBarOption({
                categories,
                series: [
                  {
                    name: "Nilai neto",
                    data: categoryStats.map((item) => item.netto),
                    color: CHART_COLORS.teal,
                  },
                ],
                horizontal: true,
                valueFormatter: formatCompactCurrency,
                showLabels: true,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("categories", event.name);
              }}
              table={<DataTable columns={categoryColumns} rows={categoryStats} getRowKey={(row) => row.key} dense />}
              footer="Klik batang untuk memfilter kategori. Volume kecil tidak otomatis berarti performa buruk."
            />

            <ChartCard
              title="Pangsa neto vs transaksi per platform"
              description="Membandingkan kontribusi nilai neto dan jumlah transaksi tiap platform."
              option={categoryBarOption({
                categories: platforms,
                series: platformShareSeries,
                horizontal: true,
                valueFormatter: (value) => formatPercent(value / 100, 1),
                showLabels: true,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("platforms", event.name);
              }}
              table={
                <DataTable
                  columns={[
                    { key: "key", header: "Platform", render: (row: GroupRow) => row.key },
                    {
                      key: "nettoShare",
                      header: "Pangsa neto",
                      align: "right",
                      sortValue: (row: GroupRow) => row.nettoShare,
                      render: (row: GroupRow) => formatPercent(row.nettoShare, 1),
                    },
                    {
                      key: "countShare",
                      header: "Pangsa transaksi",
                      align: "right",
                      sortValue: (row: GroupRow) => row.countShare,
                      render: (row: GroupRow) => formatPercent(row.countShare, 1),
                    },
                  ]}
                  rows={platformStats}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer="Selisih pangsa neto dan pangsa transaksi menunjukkan indeks nilai per transaksi."
            />
          </div>

          <ChartCard
            title="Matriks kategori × platform"
            description="Kontribusi tiap kombinasi kategori dan platform pada filter aktif."
            headerExtra={
              <SegmentedControl
                label="Metrik heatmap"
                value={heatmapMetric}
                onChange={setHeatmapMetric}
                options={[
                  { value: "netto", label: "Neto" },
                  { value: "count", label: "Transaksi" },
                ]}
              />
            }
            option={heatmapOption({
              xLabels: platforms,
              yLabels: categories,
              data: categoryPlatformMatrix.data,
              max: categoryPlatformMatrix.max,
              valueFormatter: heatmapMetric === "netto" ? formatCompactCurrency : formatNumber,
              colors: ["#F0F9FF", "#BAE6FD", "#38BDF8", "#0284C7", "#0C4A6E"],
            })}
            height={330}
            onPointClick={(event) => {
              const cell = matrixClick(event.value);
              if (!cell) return;
              const platform = platforms[cell.x];
              const category = categories[cell.y];
              if (platform) toggleFilter("platforms", platform);
              if (category) toggleFilter("categories", category);
            }}
            table={
              <DataTable
                columns={[
                  { key: "category", header: "Kategori", render: (row: { category: string }) => row.category },
                  ...platforms.map((platform, index) => ({
                    key: platform,
                    header: platform,
                    align: "right" as const,
                    render: (row: { values: number[] }) =>
                      heatmapMetric === "netto"
                        ? formatCompactCurrency(row.values[index] ?? 0)
                        : formatNumber(row.values[index] ?? 0),
                  })),
                ]}
                rows={categories.map((category, categoryIndex) => ({
                  category,
                  values: platforms.map(
                    (_, platformIndex) =>
                      categoryPlatformMatrix.data[categoryIndex * platforms.length + platformIndex]?.[2] ??
                      0,
                  ),
                }))}
                getRowKey={(row) => row.category}
                dense
              />
            }
            footer="Klik sel untuk memfilter kategori dan platform sekaligus."
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Tren neto bulanan per platform"
              description="Lima platform, nilai neto atau jumlah transaksi per bulan."
              headerExtra={
                <SegmentedControl
                  label="Metrik tren"
                  value={trendMetric}
                  onChange={setTrendMetric}
                  options={[
                    { value: "netto", label: "Neto" },
                    { value: "count", label: "Transaksi" },
                  ]}
                />
              }
              option={lineOption({
                categories: trend.months.map((month) => formatMonthKey(month, true)),
                series: [...trend.series]
                  .sort((a, b) => b.data.reduce((sum, value) => sum + value, 0) - a.data.reduce((sum, value) => sum + value, 0))
                  .map((item, index) => ({
                    name: item.name,
                    data: item.data,
                    color: [
                      CHART_COLORS.blue,
                      CHART_COLORS.teal,
                      CHART_COLORS.violet,
                      CHART_COLORS.amber,
                      CHART_COLORS.rose,
                    ][index % 5],
                  })),
                valueFormatter: trendMetric === "netto" ? formatCompactCurrency : formatNumber,
                rotateLabels: 42,
              })}
              height={320}
              table={
                <DataTable
                  columns={[
                    { key: "month", header: "Bulan", render: (row: { month: string }) => formatMonthKey(row.month) },
                    ...trend.series.map((series) => ({
                      key: series.name,
                      header: series.name,
                      align: "right" as const,
                      render: (row: { values: number[] }) => formatCompactCurrency(row.values[trend.series.indexOf(series)] ?? 0),
                    })),
                  ]}
                  rows={trend.months.map((month, index) => ({
                    month,
                    values: trend.series.map((series) => series.data[index] ?? 0),
                  }))}
                  getRowKey={(row) => row.month}
                  dense
                />
              }
              footer="Klik legenda untuk menyembunyikan/menampilkan platform. Bulan parsial tetap ditampilkan."
            />

            <ChartCard
              title="Matriks platform × metode pembayaran"
              description="Jumlah transaksi tiap kombinasi platform dan metode pembayaran."
              option={heatmapOption({
                xLabels: payments.map((payment) => PAYMENT_SHORT_LABELS[payment] ?? payment),
                yLabels: platforms,
                data: paymentPlatformMatrix.data,
                max: paymentPlatformMatrix.max,
                valueFormatter: formatNumber,
                colors: ["#F5F3FF", "#DDD6FE", "#A78BFA", "#7C3AED", "#4C1D95"],
              })}
              height={320}
              onPointClick={(event) => {
                const cell = matrixClick(event.value);
                if (!cell) return;
                const payment = payments[cell.x];
                const platform = platforms[cell.y];
                if (payment) toggleFilter("payments", payment);
                if (platform) toggleFilter("platforms", platform);
              }}
              table={
                <DataTable
                  columns={[
                    { key: "platform", header: "Platform", render: (row: { platform: string }) => row.platform },
                    ...payments.map((payment, index) => ({
                      key: payment,
                      header: PAYMENT_SHORT_LABELS[payment] ?? payment,
                      align: "right" as const,
                      render: (row: { values: number[] }) => formatNumber(row.values[index] ?? 0),
                    })),
                  ]}
                  rows={platforms.map((platform, platformIndex) => ({
                    platform,
                    values: payments.map(
                      (_, paymentIndex) =>
                        paymentPlatformMatrix.data[platformIndex * payments.length + paymentIndex]?.[2] ?? 0,
                    ),
                  }))}
                  getRowKey={(row) => row.platform}
                  dense
                />
              }
              footer="Label pembayaran diringkas untuk tampilan; nilai filter tetap memakai label asli dataset."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Distribusi rating per platform"
              description="Komposisi 100% rating 1–5 bintang di tiap platform."
              option={categoryBarOption({
                categories: platforms,
                series: ratingMatrix.series.map((series, index) => ({
                  name: series.name,
                  data: series.data,
                  color: ["#E11D48", "#F97316", "#D97706", "#65A30D", "#059669"][index] ?? CHART_COLORS.blue,
                })),
                horizontal: true,
                percentStack: true,
                stacked: true,
                valueFormatter: formatNumber,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("platforms", event.name);
              }}
              table={
                <DataTable
                  columns={[
                    { key: "platform", header: "Platform", render: (row: { platform: string }) => row.platform },
                    ...ratingMatrix.series.map((series) => ({
                      key: series.name,
                      header: series.name,
                      align: "right" as const,
                      render: (row: { values: number[] }) => formatNumber(row.values[ratingMatrix.series.indexOf(series)] ?? 0),
                    })),
                  ]}
                  rows={ratingMatrix.platforms.map((platform, index) => ({
                    platform,
                    values: ratingMatrix.series.map((series) => series.data[index] ?? 0),
                  }))}
                  getRowKey={(row) => row.platform}
                  dense
                />
              }
              footer="Rating platform dipengaruhi status keterlambatan; bandingkan bersama late rate di tabel."
            />

            <ChartCard
              title="Pangsa neto kategori (treemap)"
              description="Luas kotak sebanding dengan nilai neto kategori."
              option={treemapOption({
                data: categoryStats.map((item) => ({ name: item.key, value: item.netto })),
                valueFormatter: formatCompactCurrency,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("categories", event.name);
              }}
              table={<DataTable columns={categoryColumns.slice(0, 4)} rows={categoryStats} getRowKey={(row) => row.key} dense />}
              footer={topCategory ? `Kategori teratas: ${topCategory.key} · ${formatPercent(topCategory.nettoShare, 1)} dari neto terfilter.` : undefined}
            />
          </div>

          <div>
            <div className="mb-2">
              <h2 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                Tabel performa platform
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Lima platform, diurutkan berdasarkan nilai neto terfilter.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-card">
              <DataTable
                columns={platformColumns}
                rows={platformStats}
                getRowKey={(row) => row.key}
                initialSort={{ key: "netto", direction: "desc" }}
                dense
              />
            </div>
          </div>
        </>
      )}
    </DashboardPage>
  );
}
