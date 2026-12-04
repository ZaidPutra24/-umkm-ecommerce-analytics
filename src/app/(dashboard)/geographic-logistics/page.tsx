"use client";

import {
  Clock3,
  MapPin,
  PackageCheck,
  ReceiptText,
  Route,
  Truck,
  UserMinus,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { MapCard } from "@/components/dashboard/map-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  boxplotBy,
  groupStats,
  matrixOf,
  ratingByDeliveryStatus,
  routeFlows,
  summarize,
} from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import {
  CHART_COLORS,
} from "@/lib/charts/theme";
import {
  bubbleScatterOption,
  categoryBarOption,
  boxplotOption,
  heatmapOption,
} from "@/lib/charts/builders";
import { DELIVERY_COLORS, DELIVERY_STATUSES, RATING_COLORS } from "@/lib/constants";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDecimal,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { GroupRow } from "@/types";
import type { RouteFlow } from "@/lib/data/aggregate";

const ProvinceMap = dynamic(
  () => import("@/components/charts/province-map").then((module) => module.ProvinceMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[430px] flex-col items-center justify-center gap-2 rounded-md border border-border bg-slate-50">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-accent" />
        <p className="text-xs text-slate-500">Menyiapkan peta provinsi…</p>
      </div>
    ),
  },
);

type GeoMetric =
  | "netto"
  | "count"
  | "lateRate"
  | "criticalLateRate"
  | "avgRating"
  | "repeatRate"
  | "highChurnShare";

const METRICS: {
  value: GeoMetric;
  label: string;
  dataRange: boolean;
}[] = [
  { value: "netto", label: "Nilai neto", dataRange: false },
  { value: "count", label: "Jumlah transaksi", dataRange: false },
  { value: "lateRate", label: "Late delivery rate", dataRange: true },
  { value: "criticalLateRate", label: "Keterlambatan kritis", dataRange: true },
  { value: "avgRating", label: "Rata-rata rating", dataRange: true },
  { value: "repeatRate", label: "Repeat order rate", dataRange: true },
  { value: "highChurnShare", label: "High/critical churn", dataRange: true },
];

function metricOf(metric: GeoMetric, row: GroupRow): number {
  switch (metric) {
    case "netto":
      return row.netto;
    case "count":
      return row.count;
    case "lateRate":
      return row.lateRate;
    case "criticalLateRate":
      return row.criticalLateRate;
    case "avgRating":
      return row.avgRating;
    case "repeatRate":
      return row.repeatRate;
    case "highChurnShare":
      return row.highChurnShare;
    default:
      return 0;
  }
}

export default function GeographicLogisticsPage() {
  const { filtered, filters, toggleFilter } = useFilters();
  const [metric, setMetric] = useState<GeoMetric>("netto");
  const [showFlows, setShowFlows] = useState(true);
  const [flowLimit, setFlowLimit] = useState("30");

  const summary = useMemo(() => summarize(filtered), [filtered]);
  const buyerStats = useMemo(
    () =>
      new Map(
        groupStats(filtered, (row) => row.buyerProvince).map((row) => [row.key, row]),
      ),
    [filtered],
  );
  const sellerStats = useMemo(
    () =>
      new Map(
        groupStats(filtered, (row) => row.sellerProvince).map((row) => [row.key, row]),
      ),
    [filtered],
  );
  const buyerList = useMemo(
    () => [...buyerStats.values()].sort((a, b) => b.netto - a.netto),
    [buyerStats],
  );
  const sellerList = useMemo(
    () => [...sellerStats.values()].sort((a, b) => b.netto - a.netto),
    [sellerStats],
  );
  const courierStats = useMemo(
    () => groupStats(filtered, (row) => row.courier),
    [filtered],
  );
  const regionStats = useMemo(
    () => groupStats(filtered, (row) => row.region).sort((a, b) => b.lateRate - a.lateRate),
    [filtered],
  );
  const flows = useMemo(() => routeFlows(filtered, Number(flowLimit)), [filtered, flowLimit]);
  const ratingByDelivery = useMemo(() => ratingByDeliveryStatus(filtered), [filtered]);
  const durationBox = useMemo(
    () =>
      boxplotBy(
        filtered,
        (row) => row.deliveryStatus,
        [...DELIVERY_STATUSES],
        (row) => row.durationDays,
      ),
    [filtered],
  );
  const regionDelivery = useMemo(
    () =>
      matrixOf(
        filtered,
        (row) => row.region,
        (row) => row.deliveryStatus,
        regionStats.map((row) => row.key),
        [...DELIVERY_STATUSES],
      ),
    [filtered, regionStats],
  );

  const metricConfig = METRICS.find((item) => item.value === metric) ?? METRICS[0]!;
  const metricValue = useCallback(
    (row: GroupRow) => metricOf(metric, row),
    [metric],
  );
  const formatMetric = useCallback(
    (value: number) => {
      if (metric === "netto") return formatCompactCurrency(value);
      if (metric === "count") return formatNumber(value);
      if (metric === "avgRating") return `${formatDecimal(value, 2)} / 5`;
      return formatPercent(value, 1);
    },
    [metric],
  );
  const handleProvinceClick = useCallback(
    (province: string) => toggleFilter("buyerProvinces", province),
    [toggleFilter],
  );

  const buyerChartRows = buyerList.slice(0, 12);
  const sellerChartRows = sellerList.slice(0, 12);
  const topRoutes = flows.slice(0, 15);

  const buyerColumns: DataTableColumn<GroupRow>[] = [
    { key: "province", header: "Provinsi pembeli", render: (row) => row.key },
    {
      key: "metric",
      header: metricConfig.label,
      align: "right",
      sortValue: (row) => metricValue(row),
      render: (row) => formatMetric(metricValue(row)),
    },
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
      key: "late",
      header: "Late",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
    {
      key: "rating",
      header: "Rating",
      align: "right",
      sortValue: (row) => row.avgRating,
      render: (row) => formatDecimal(row.avgRating, 2),
    },
  ];

  const sellerColumns: DataTableColumn<GroupRow>[] = [
    { key: "province", header: "Provinsi penjual", render: (row) => row.key },
    {
      key: "netto",
      header: "Neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "late",
      header: "Late",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
  ];

  const courierColumns: DataTableColumn<GroupRow>[] = [
    { key: "courier", header: "Ekspedisi", render: (row) => row.key },
    {
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
    {
      key: "duration",
      header: "Avg durasi",
      align: "right",
      sortValue: (row) => row.avgDuration,
      render: (row) => `${formatDecimal(row.avgDuration, 1)} hari`,
    },
    {
      key: "late",
      header: "Late rate",
      align: "right",
      sortValue: (row) => row.lateRate,
      render: (row) => formatPercent(row.lateRate, 1),
    },
    {
      key: "rating",
      header: "Rating",
      align: "right",
      sortValue: (row) => row.avgRating,
      render: (row) => formatDecimal(row.avgRating, 2),
    },
    {
      key: "shipping",
      header: "Avg ongkir",
      align: "right",
      sortValue: (row) => row.avgShipping,
      render: (row) => formatCurrency(row.avgShipping),
    },
  ];

  const routeColumns: DataTableColumn<RouteFlow>[] = [
    {
      key: "route",
      header: "Rute penjual → pembeli",
      render: (row) => `${row.from} → ${row.to}`,
    },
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
  ];

  const boxColumns: DataTableColumn<{ label: string; values: [number, number, number, number, number] }>[] = [
    { key: "label", header: "Status kirim", render: (row) => row.label },
    {
      key: "min",
      header: "Min",
      align: "right",
      render: (row) => `${formatDecimal(row.values[0], 1)} hr`,
    },
    {
      key: "q1",
      header: "Q1",
      align: "right",
      render: (row) => `${formatDecimal(row.values[1], 1)} hr`,
    },
    {
      key: "median",
      header: "Median",
      align: "right",
      render: (row) => `${formatDecimal(row.values[2], 1)} hr`,
    },
    {
      key: "q3",
      header: "Q3",
      align: "right",
      render: (row) => `${formatDecimal(row.values[3], 1)} hr`,
    },
    {
      key: "max",
      header: "Maks",
      align: "right",
      render: (row) => `${formatDecimal(row.values[4], 1)} hr`,
    },
  ];

  return (
    <DashboardPage
      title="Geographic & Logistics"
      description="Sebaran provinsi pembeli dan penjual, arus pengiriman antarpulau, performa ekspedisi, durasi, serta hubungan keterlambatan dengan rating."
      actions={
        <Badge variant="outline" className="gap-1.5">
          <Route className="h-3 w-3" /> 38 provinsi
        </Badge>
      }
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner tone="warning">
            Peta memakai batas 38 provinsi. Rute penjual → pembeli adalah pasangan provinsi pada
            dataset, <strong>bukan jarak</strong> atau rute kurir aktual. Dataset tidak menyediakan
            koordinat transaksi maupun tanggal janji kirim.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Provinsi pembeli aktif"
              value={formatNumber(buyerStats.size)}
              icon={MapPin}
              tone="accent"
              subtext={`Dari 38 provinsi nasional · ${formatNumber(sellerStats.size)} provinsi penjual`}
              definition={{
                formula: "COUNT(DISTINCT provinsi_pembeli) pada hasil filter.",
                fields: "provinsi_pembeli, provinsi_penjual",
              }}
            />
            <KpiCard
              label="Nilai neto"
              value={formatCompactCurrency(summary.netto)}
              icon={ReceiptText}
              subtext={formatCurrency(summary.netto)}
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) setelah filter global.",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba.",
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
              label="Rata-rata durasi"
              value={`${formatDecimal(summary.avgDuration, 1)} hari`}
              icon={Clock3}
              tone="accent"
              subtext="Simple average per transaksi"
              definition={{
                formula: "AVG(durasi_pengiriman_hari).",
                fields: "durasi_pengiriman_hari",
              }}
            />
            <KpiCard
              label="Ongkir ditanggung pembeli"
              value={formatCompactCurrency(summary.shippingPaid)}
              icon={PackageCheck}
              tone="success"
              subtext={`Cakupan subsidi ${formatPercent(summary.subsidyCoverage)}`}
              definition={{
                formula: "SUM(ongkos_kirim_riil_idr − subsidi_gratis_ongkir_idr).",
                fields: "ongkos_kirim_riil_idr, subsidi_gratis_ongkir_idr",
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
          </div>

          <MapCard
            title="Peta choropleth provinsi pembeli"
            description="Pilih indikator, arahkan kursor untuk detail, lalu klik provinsi untuk menambahkan filter pembeli. Garis menunjukkan arus penjual → pembeli."
            height={440}
            headerExtra={
              <div className="flex flex-wrap items-center gap-1.5">
                <Select
                  aria-label="Indikator peta"
                  value={metric}
                  onChange={(event) => setMetric(event.target.value as GeoMetric)}
                  className="h-8 w-[168px] text-[11px]"
                  wrapperClassName="w-[168px]"
                >
                  {METRICS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </Select>
                <Button
                  type="button"
                  size="sm"
                  variant={showFlows ? "accent" : "outline"}
                  className="h-8 gap-1 text-[11px]"
                  aria-pressed={showFlows}
                  onClick={() => setShowFlows((previous) => !previous)}
                >
                  <Route className="h-3.5 w-3.5" />
                  Arus
                </Button>
                <Select
                  aria-label="Jumlah arus teratas"
                  value={flowLimit}
                  onChange={(event) => setFlowLimit(event.target.value)}
                  className="h-8 w-[92px] text-[11px]"
                  wrapperClassName="w-[92px]"
                  disabled={!showFlows}
                >
                  <option value="15">Top 15</option>
                  <option value="30">Top 30</option>
                  <option value="50">Top 50</option>
                </Select>
              </div>
            }
            table={
              <DataTable
                columns={buyerColumns}
                rows={buyerList}
                getRowKey={(row) => row.key}
                initialSort={{ key: "metric", direction: "desc" }}
                dense
              />
            }
            footer={`${metricConfig.label} per provinsi pembeli. Nilai peta dan tabel memakai hasil filter yang sama. ${showFlows ? `Menampilkan ${flows.length} arus provinsi teratas.` : "Arus disembunyikan."}`}
          >
            <ProvinceMap
              stats={buyerStats}
              metricLabel={metricConfig.label}
              metricValue={metricValue}
              formatValue={formatMetric}
              dataRange={metricConfig.dataRange}
              flows={flows}
              showFlows={showFlows}
              selectedProvinces={filters.buyerProvinces}
              onProvinceClick={handleProvinceClick}
              height={440}
            />
          </MapCard>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Top 12 provinsi pembeli"
              description="Kontribusi nilai neto per provinsi pembeli. Klik batang untuk memfilter."
              option={categoryBarOption({
                categories: buyerChartRows.map((row) => row.key),
                series: [
                  {
                    name: "Nilai neto",
                    data: buyerChartRows.map((row) => row.netto),
                    color: CHART_COLORS.blue,
                  },
                ],
                horizontal: true,
                valueFormatter: formatCompactCurrency,
                showLabels: true,
              })}
              height={340}
              onPointClick={(event) => {
                if (event.name) toggleFilter("buyerProvinces", event.name);
              }}
              table={
                <DataTable
                  columns={buyerColumns.slice(0, 4)}
                  rows={buyerList}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer={`Menampilkan 12 dari ${buyerStats.size} provinsi pembeli aktif.`}
            />

            <ChartCard
              title="Top 12 provinsi penjual"
              description="Kontribusi nilai neto per provinsi penjual. Klik batang untuk memfilter."
              option={categoryBarOption({
                categories: sellerChartRows.map((row) => row.key),
                series: [
                  {
                    name: "Nilai neto",
                    data: sellerChartRows.map((row) => row.netto),
                    color: CHART_COLORS.teal,
                  },
                ],
                horizontal: true,
                valueFormatter: formatCompactCurrency,
              })}
              height={340}
              onPointClick={(event) => {
                if (event.name) toggleFilter("sellerProvinces", event.name);
              }}
              table={
                <DataTable
                  columns={sellerColumns}
                  rows={sellerList}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer={`Menampilkan 12 dari ${sellerStats.size} provinsi penjual aktif.`}
            />
          </div>

          <ChartCard
            title="Arus pengiriman penjual → pembeli"
            description="Top 15 pasangan provinsi berdasarkan jumlah transaksi. Klik batang untuk memfilter provinsi penjual dan pembeli sekaligus."
            option={categoryBarOption({
              categories: topRoutes.map((row) => `${row.from} → ${row.to}`),
              series: [
                {
                  name: "Transaksi",
                  data: topRoutes.map((row) => row.count),
                  color: CHART_COLORS.violet,
                },
              ],
              horizontal: true,
              valueFormatter: formatNumber,
              showLabels: true,
              categoryLabelWidth: 220,
            })}
            height={360}
            onPointClick={(event) => {
              const route = topRoutes[event.dataIndex ?? -1];
              if (!route) return;
              toggleFilter("sellerProvinces", route.from);
              toggleFilter("buyerProvinces", route.to);
            }}
            table={
              <DataTable
                columns={routeColumns}
                rows={flows}
                getRowKey={(row) => `${row.from}-${row.to}`}
                dense
              />
            }
            footer="Rute adalah pasangan provinsi pada dataset, bukan jarak atau rute ekspedisi aktual."
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Performa ekspedisi"
              description="Sumbu x = rata-rata durasi; sumbu y = late delivery rate; ukuran gelembung = jumlah transaksi."
              option={bubbleScatterOption({
                points: courierStats.map((row) => ({
                  name: row.key,
                  x: row.avgDuration,
                  y: row.lateRate * 100,
                  size: row.count,
                  extra: `<div style="color:#64748B">Rating: <strong style="color:#0F172A">${formatDecimal(row.avgRating, 2)}</strong></div>`,
                })),
                xName: "Rata-rata durasi",
                yName: "Late rate",
                xFormatter: (value) => `${formatDecimal(value, 1)} hr`,
                yFormatter: (value) => formatPercent(value / 100, 1),
                color: CHART_COLORS.amber,
                sizeScale: 34,
              })}
              height={330}
              table={<DataTable columns={courierColumns} rows={courierStats} getRowKey={(row) => row.key} dense />}
              footer="Tidak ada filter klik pada ekspedisi; gunakan tabel untuk membandingkan tujuh layanan."
            />

            <ChartCard
              title="Durasi pengiriman per status"
              description="Boxplot durasi aktual: kotak = Q1–Q3, garis tengah = median. Dihitung dari transaksi terfilter."
              option={boxplotOption({
                categories: durationBox.categories,
                data: durationBox.data,
                color: CHART_COLORS.sky,
                valueFormatter: (value) => `${formatDecimal(value, 1)} hari`,
              })}
              height={330}
              onPointClick={(event) => {
                if (event.name) toggleFilter("deliveryStatuses", event.name);
              }}
              table={
                <DataTable
                  columns={boxColumns}
                  rows={durationBox.categories.map((label, index) => ({
                    label,
                    values: durationBox.data[index] ?? [0, 0, 0, 0, 0],
                  }))}
                  getRowKey={(row) => row.label}
                  dense
                />
              }
              footer="Klik kotak untuk memfilter status keterlambatan."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Komposisi status kirim per wilayah"
              description="Komposisi 100% status keterlambatan pada empat wilayah pengiriman."
              option={categoryBarOption({
                categories: regionStats.map((row) => row.key),
                series: DELIVERY_STATUSES.map((status) => ({
                  name: status,
                  data: regionDelivery.yLabels.map(
                    (_, regionIndex) =>
                      regionDelivery.data[
                        regionIndex * regionDelivery.xLabels.length +
                          DELIVERY_STATUSES.indexOf(status)
                      ]?.[2] ?? 0,
                  ),
                  color: DELIVERY_COLORS[status],
                })),
                horizontal: true,
                stacked: true,
                percentStack: true,
                valueFormatter: formatNumber,
              })}
              height={320}
              table={
                <DataTable
                  columns={[
                    { key: "region", header: "Wilayah", render: (row: { region: string }) => row.region },
                    ...DELIVERY_STATUSES.map((status, statusIndex) => ({
                      key: status,
                      header: status,
                      align: "right" as const,
                      render: (row: { values: number[] }) =>
                        formatNumber(row.values[statusIndex] ?? 0),
                    })),
                    {
                      key: "total",
                      header: "Total",
                      align: "right" as const,
                      render: (row: { total: number }) => formatNumber(row.total),
                    },
                  ]}
                  rows={regionStats.map((region, regionIndex) => {
                    const values = DELIVERY_STATUSES.map(
                      (_, statusIndex) =>
                        regionDelivery.data[
                          regionIndex * regionDelivery.xLabels.length + statusIndex
                        ]?.[2] ?? 0,
                    );
                    return {
                      region: region.key,
                      values,
                      total: values.reduce((sum, value) => sum + value, 0),
                    };
                  })}
                  getRowKey={(row) => row.region}
                  dense
                />
              }
              footer="Wilayah pengiriman bukan filter global; angka tetap mengikuti filter aktif lainnya."
            />

            <ChartCard
              title="Rating vs status keterlambatan"
              description="Komposisi 100% rating 1–5 bintang pada tiap status pengiriman."
              option={categoryBarOption({
                categories: ratingByDelivery.statuses,
                series: ratingByDelivery.series.map((series, index) => ({
                  name: series.name,
                  data: series.data,
                  color: RATING_COLORS[String(index + 1)] ?? CHART_COLORS.blue,
                })),
                horizontal: true,
                stacked: true,
                percentStack: true,
                valueFormatter: formatNumber,
              })}
              height={320}
              onPointClick={(event) => {
                if (event.name) toggleFilter("deliveryStatuses", event.name);
              }}
              table={
                <DataTable
                  columns={[
                    {
                      key: "status",
                      header: "Status",
                      render: (row: { status: string }) => row.status,
                    },
                    ...ratingByDelivery.series.map((series, index) => ({
                      key: series.name,
                      header: series.name,
                      align: "right" as const,
                      render: (row: { values: number[] }) =>
                        formatNumber(row.values[index] ?? 0),
                    })),
                  ]}
                  rows={ratingByDelivery.statuses.map((status, statusIndex) => ({
                    status,
                    values: ratingByDelivery.series.map(
                      (series) => series.data[statusIndex] ?? 0,
                    ),
                  }))}
                  getRowKey={(row) => row.status}
                  dense
                />
              }
              footer="Rating sangat terkait status pengiriman. Jangan menyimpulkan kualitas produk tanpa konteks keterlambatan."
            />
          </div>

          <ChartCard
            title="Matriks wilayah × status kirim"
            description="Jumlah transaksi pada setiap kombinasi wilayah pengiriman dan status keterlambatan."
            option={heatmapOption({
              xLabels: [...DELIVERY_STATUSES],
              yLabels: regionDelivery.yLabels,
              data: regionDelivery.data,
              max: regionDelivery.max,
              valueFormatter: formatNumber,
              colors: ["#FFF7ED", "#FED7AA", "#FB923C", "#EA580C", "#9A3412"],
            })}
            height={260}
            table={
              <DataTable
                columns={[
                  { key: "region", header: "Wilayah", render: (row: { region: string }) => row.region },
                  ...DELIVERY_STATUSES.map((status, statusIndex) => ({
                    key: status,
                    header: status,
                    align: "right" as const,
                    render: (row: { values: number[] }) =>
                      formatNumber(row.values[statusIndex] ?? 0),
                  })),
                ]}
                rows={regionStats.map((region, regionIndex) => ({
                  region: region.key,
                  values: DELIVERY_STATUSES.map(
                    (_, statusIndex) =>
                      regionDelivery.data[regionIndex * DELIVERY_STATUSES.length + statusIndex]?.[2] ??
                      0,
                  ),
                }))}
                getRowKey={(row) => row.region}
                dense
              />
            }
            footer="Warna gelap menunjukkan jumlah transaksi lebih besar; tabel memuat angka yang sama."
          />
        </>
      )}
    </DashboardPage>
  );
}
