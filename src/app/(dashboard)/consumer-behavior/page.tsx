"use client";

import { Repeat2, ShoppingCart, Users, Wallet } from "lucide-react";
import { useMemo } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import {
  ageGroupStats,
  categoryByGeneration,
  dayHourMatrix,
  groupStats,
  hourCounts,
  summarize,
} from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import {
  AGE_GROUPS,
  CATEGORICAL_COLORS,
  GENDER_COLORS,
} from "@/lib/constants";
import { CHART_COLORS } from "@/lib/charts/theme";
import {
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

const HOUR_LABELS = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, "0")}:00`);

export default function ConsumerBehaviorPage() {
  const { filtered, toggleFilter } = useFilters();
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const ageStats = useMemo(() => ageGroupStats(filtered), [filtered]);
  const genderStats = useMemo(() => groupStats(filtered, (row) => row.gender), [filtered]);
  const categoryStats = useMemo(
    () => groupStats(filtered, (row) => row.category),
    [filtered],
  );
  const hours = useMemo(() => hourCounts(filtered), [filtered]);
  const matrix = useMemo(() => dayHourMatrix(filtered), [filtered]);
  const generation = useMemo(
    () => categoryByGeneration(filtered, categoryStats.map((item) => item.key)),
    [filtered, categoryStats],
  );
  const segments = useMemo(
    () => groupStats(filtered, (row) => `${row.ageGroup} · ${row.gender}`),
    [filtered],
  );

  const dominantAge = [...ageStats].sort((a, b) => b.count - a.count)[0];

  const ageColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Kelompok usia", render: (row) => row.key },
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
      key: "aov",
      header: "AOV neto",
      align: "right",
      sortValue: (row) => row.aovNetto,
      render: (row) => formatCurrency(row.aovNetto),
    },
    {
      key: "repeat",
      header: "Repeat",
      align: "right",
      sortValue: (row) => row.repeatRate,
      render: (row) => formatPercent(row.repeatRate, 1),
    },
  ];

  const genderColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Gender", render: (row) => row.key },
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
      key: "aov",
      header: "AOV neto",
      align: "right",
      sortValue: (row) => row.aovNetto,
      render: (row) => formatCurrency(row.aovNetto),
    },
  ];

  const segmentColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Segmen usia · gender", render: (row) => row.key },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "repeat",
      header: "Repeat",
      align: "right",
      sortValue: (row) => row.repeatRate,
      render: (row) => formatPercent(row.repeatRate, 1),
    },
    {
      key: "loyalty",
      header: "Loyalitas",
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
    {
      key: "rating",
      header: "Rating",
      align: "right",
      sortValue: (row) => row.avgRating,
      render: (row) => formatDecimal(row.avgRating, 2),
    },
    {
      key: "late",
      header: "Late rate",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
  ];

  return (
    <DashboardPage
      title="Consumer Behavior"
      description="Memahami siapa yang berbelanja: demografi, kelompok usia, gender, waktu transaksi, dan preferensi kategori per generasi."
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner>
            Kelompok usia mengikuti aturan tetap: Gen Z 17–27, Milenial 28–43, Gen X 44–60 tahun.
            Analisis bersifat deskriptif; tidak ada klaim kausal dari demografi.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Transaksi terfilter"
              value={formatNumber(summary.count)}
              icon={ShoppingCart}
              subtext="Setelah seluruh filter global diterapkan"
              definition={{
                formula: "COUNT(*) setelah filter global.",
                fields: "transaksi_id",
              }}
            />
            <KpiCard
              label="Rata-rata usia"
              value={`${formatDecimal(summary.avgAge, 1)} th`}
              icon={Users}
              tone="accent"
              subtext="Rentang dataset 17–60 tahun"
              definition={{
                formula: "AVG(usia_pembeli) sederhana per transaksi.",
                fields: "usia_pembeli",
              }}
            />
            <KpiCard
              label="Female share"
              value={formatPercent(summary.femaleShare)}
              icon={Users}
              tone="success"
              subtext={`${formatNumber(filtered.filter((row) => row.gender === "Perempuan").length)} transaksi perempuan`}
              definition={{
                formula: "COUNT(gender_pembeli = 'Perempuan') ÷ COUNT(*).",
                fields: "gender_pembeli",
              }}
            />
            <KpiCard
              label="Kelompok usia dominan"
              value={dominantAge?.key ?? "—"}
              icon={Users}
              subtext={
                dominantAge
                  ? `${formatPercent(dominantAge.countShare, 1)} dari transaksi terfilter`
                  : "—"
              }
              definition={{
                formula:
                  "Kelompok usia dengan COUNT(*) terbesar: Gen Z 17–27, Milenial 28–43, Gen X 44–60.",
                fields: "usia_pembeli → ageGroup",
              }}
            />
            <KpiCard
              label="AOV neto"
              value={formatCompactCurrency(summary.aovNetto)}
              icon={Wallet}
              tone="accent"
              subtext="Nilai neto per transaksi"
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) ÷ COUNT(*).",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba.",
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
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              title="Komposisi gender"
              description="Pangsa transaksi berdasarkan gender pembeli."
              option={donutOption({
                data: genderStats.map((item) => ({ name: item.key, value: item.count })),
                colors: GENDER_COLORS,
                centerValue: formatNumber(summary.count),
                centerLabel: "transaksi",
                valueFormatter: formatNumber,
              })}
              height={280}
              onPointClick={(event) => {
                if (event.name) toggleFilter("genders", event.name);
              }}
              table={<DataTable columns={genderColumns} rows={genderStats} getRowKey={(row) => row.key} dense />}
              footer="Klik irisan untuk memfilter gender."
            />

            <ChartCard
              className="xl:col-span-2"
              title="Distribusi kelompok usia"
              description="Jumlah transaksi dan AOV neto per kelompok usia."
              option={categoryBarOption({
                categories: ageStats.map((item) => item.key),
                series: [
                  {
                    name: "Transaksi",
                    data: ageStats.map((item) => item.count),
                    color: CHART_COLORS.blue,
                  },
                ],
                horizontal: false,
                valueFormatter: formatNumber,
                showLabels: true,
              })}
              height={280}
              onPointClick={(event) => {
                if (event.name) toggleFilter("ageGroups", event.name);
              }}
              table={<DataTable columns={ageColumns} rows={ageStats} getRowKey={(row) => row.key} dense />}
              footer={AGE_GROUPS.map((group) => `${group.key}: ${group.range}`).join(" · ")}
            />
          </div>

          <ChartCard
            title="Preferensi kategori per generasi"
            description="Komposisi 100% jumlah transaksi tiap generasi menurut kategori produk."
            option={categoryBarOption({
              categories: generation.map((item) => item.generation),
              series: generation.length
                ? categoryStats.map((category, index) => ({
                    name: category.key,
                    data: generation.map((item) => item.values[index] ?? 0),
                    color: CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length],
                  }))
                : [],
              percentStack: true,
              stacked: true,
              valueFormatter: formatNumber,
            })}
            height={320}
            onPointClick={(event) => {
              const age = event.name;
              const category = event.seriesName;
              if (age) toggleFilter("ageGroups", age);
              if (category) toggleFilter("categories", category);
            }}
            table={
              <DataTable
                columns={[
                  { key: "generation", header: "Generasi", render: (row) => row.generation },
                  ...categoryStats.map((category, index) => ({
                    key: category.key,
                    header: category.key,
                    align: "right" as const,
                    render: (row: (typeof generation)[number]) =>
                      formatNumber(row.values[index] ?? 0),
                  })),
                ]}
                rows={generation}
                getRowKey={(row) => row.generation}
                dense
              />
            }
            footer="Klik segmen untuk memfilter generasi sekaligus kategori."
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              className="xl:col-span-2"
              title="Distribusi jam transaksi"
              description="Jumlah transaksi menurut jam timestamp. Dataset tidak memiliki timezone."
              option={categoryBarOption({
                categories: HOUR_LABELS,
                series: [{ name: "Transaksi", data: hours, color: CHART_COLORS.teal }],
                valueFormatter: formatNumber,
                rotateLabels: 40,
              })}
              height={280}
              table={
                <DataTable
                  columns={[
                    { key: "hour", header: "Jam", render: (row: { hour: string; count: number }) => row.hour },
                    {
                      key: "count",
                      header: "Transaksi",
                      align: "right",
                      render: (row: { hour: string; count: number }) => formatNumber(row.count),
                    },
                  ]}
                  rows={HOUR_LABELS.map((hour, index) => ({ hour, count: hours[index] ?? 0 }))}
                  getRowKey={(row) => row.hour}
                  dense
                />
              }
              footer="Jam mengikuti nilai timestamp apa adanya; tidak dikonversi ke WIB/WITA/WIT."
            />

            <ChartCard
              title="Repeat rate per usia"
              description="Pangsa transaksi repeat order di tiap kelompok usia."
              option={categoryBarOption({
                categories: ageStats.map((item) => item.key),
                series: [
                  {
                    name: "Repeat rate",
                    data: ageStats.map((item) => item.repeatRate * 100),
                    color: CHART_COLORS.emerald,
                  },
                ],
                horizontal: true,
                valueFormatter: (value) => formatPercent(value / 100, 1),
                showLabels: true,
              })}
              height={280}
              onPointClick={(event) => {
                if (event.name) toggleFilter("ageGroups", event.name);
              }}
              table={<DataTable columns={ageColumns} rows={ageStats} getRowKey={(row) => row.key} dense />}
              footer="Repeat order adalah flag transaksi; bukan bukti pelanggan yang sama kembali."
            />
          </div>

          <ChartCard
            title="Pola hari dan jam transaksi"
            description="Kepadatan transaksi per hari (Senin–Minggu) dan jam. Semakin gelap, semakin banyak transaksi."
            option={heatmapOption({
              xLabels: matrix.xLabels,
              yLabels: matrix.yLabels,
              data: matrix.data,
              max: matrix.max,
              valueFormatter: formatNumber,
              visualMapText: ["Sedikit", "Banyak"],
            })}
            height={280}
            table={
              <DataTable
                columns={[
                  { key: "day", header: "Hari", render: (row: { day: string; total: number }) => row.day },
                  {
                    key: "total",
                    header: "Transaksi",
                    align: "right",
                    render: (row: { day: string; total: number }) => formatNumber(row.total),
                  },
                ]}
                rows={matrix.yLabels.map((day, dayIndex) => ({
                  day,
                  total: matrix.xLabels.reduce(
                    (sum, _, hourIndex) => sum + (matrix.data[dayIndex * 24 + hourIndex]?.[2] ?? 0),
                    0,
                  ),
                }))}
                getRowKey={(row) => row.day}
                dense
              />
            }
            footer="Tabel fallback merangkum total per hari; heatmap menampilkan detail 24 jam."
          />

          <div>
            <div className="mb-2 flex items-end justify-between">
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500">
                  Tabel segmen usia × gender
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Enam segmen, diurutkan berdasarkan jumlah transaksi pada filter aktif.
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-card shadow-card">
              <DataTable
                columns={segmentColumns}
                rows={segments}
                getRowKey={(row) => row.key}
                initialSort={{ key: "count", direction: "desc" }}
                dense
              />
            </div>
          </div>
        </>
      )}
    </DashboardPage>
  );
}
