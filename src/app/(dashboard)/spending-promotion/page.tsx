"use client";

import { BadgePercent, Banknote, Package, Receipt, TicketPercent, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import {
  discountRatioStats,
  groupStats,
  sensitivityHistogram,
  shippingVsNetto,
  summarize,
  valueBandStats,
} from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import { useData } from "@/lib/data/data-provider";
import { CHART_COLORS } from "@/lib/charts/theme";
import {
  bubbleScatterOption,
  categoryBarOption,
  comboBarLineOption,
  groupedScatterOption,
  lineOption,
} from "@/lib/charts/builders";
import { PAYMENT_SHORT_LABELS } from "@/lib/constants";
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonthKey,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { DiscountRatioRow, ValueBandRow } from "@/lib/data/aggregate";
import type { GroupRow } from "@/types";
import type { ChartClickEvent } from "@/components/charts/echart";

type Metric = "netto" | "count";

export default function SpendingPromotionPage() {
  const { filtered, setDateRange, toggleFilter } = useFilters();
  const { meta } = useData();
  const [paymentMetric, setPaymentMetric] = useState<Metric>("netto");
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const paymentStats = useMemo(
    () => groupStats(filtered, (row) => row.payment),
    [filtered],
  );
  const categoryStats = useMemo(
    () => groupStats(filtered, (row) => row.category),
    [filtered],
  );
  const valueBands = useMemo(() => valueBandStats(filtered), [filtered]);
  const ratioBins = useMemo(() => discountRatioStats(filtered), [filtered]);
  const sensitivity = useMemo(() => sensitivityHistogram(filtered), [filtered]);
  const scatter = useMemo(() => shippingVsNetto(filtered), [filtered]);

  const monthly = useMemo(() => {
    const map = new Map<string, { gross: number; netto: number; voucher: number; subsidy: number }>();
    for (const row of filtered) {
      const current = map.get(row.monthKey) ?? { gross: 0, netto: 0, voucher: 0, subsidy: 0 };
      current.gross += row.gross;
      current.netto += row.netto;
      current.voucher += row.voucher;
      current.subsidy += row.shippingSubsidy;
      map.set(row.monthKey, current);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, value]) => ({ monthKey, ...value }));
  }, [filtered]);

  const monthLabels = monthly.map((item) => formatMonthKey(item.monthKey, true));

  const focusFromEvent = (event: ChartClickEvent) => {
    const item = monthly[event.dataIndex ?? -1];
    if (!item) return;
    const year = item.monthKey.slice(0, 4);
    const month = item.monthKey.slice(5, 7);
    const days = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
    setDateRange(`${item.monthKey}-01`, `${item.monthKey}-${String(days).padStart(2, "0")}`);
  };

  const totalDiscount = summary.voucher + summary.subsidy;
  const bubblePoints = categoryStats.map((item) => ({
    name: item.key,
    x: item.discountBurden * 100,
    y: item.aovNetto,
    size: item.netto,
  }));

  const ratioColumns: DataTableColumn<DiscountRatioRow>[] = [
    { key: "label", header: "Kelas rasio", render: (row) => row.label },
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
      sortValue: (row) => row.share,
      render: (row) => formatPercent(row.share, 1),
    },
    {
      key: "avg",
      header: "Avg neto",
      align: "right",
      sortValue: (row) => row.avgNetto,
      render: (row) => formatCurrency(row.avgNetto),
    },
    {
      key: "netto",
      header: "Total neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
  ];

  const valueColumns: DataTableColumn<ValueBandRow>[] = [
    { key: "label", header: "Kelas nilai neto", render: (row) => row.label },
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
      sortValue: (row) => row.share,
      render: (row) => formatPercent(row.share, 1),
    },
    {
      key: "avg",
      header: "Avg neto",
      align: "right",
      sortValue: (row) => row.avgNetto,
      render: (row) => formatCurrency(row.avgNetto),
    },
    {
      key: "netto",
      header: "Total neto",
      align: "right",
      sortValue: (row) => row.netto,
      render: (row) => formatCurrency(row.netto),
    },
  ];

  return (
    <DashboardPage
      title="Spending & Promotion"
      description="Membaca komposisi nilai transaksi, beban voucher dan subsidi ongkir, kelas nilai belanja, serta sensitivitas ongkir pembeli."
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner tone="warning">
            {meta
              ? `${formatNumber(meta.quality.discountRatioAboveOneRows)} transaksi memiliki rasio diskon >100%; ${formatNumber(meta.quality.cappedDiscountRatioRows)} di-cap 1,5. `
              : ""}
            Rasio efektivitas diskon adalah proxy beban, bukan bukti kausalitas. Nilai neto termasuk
            ongkir bersih, bukan laba.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Nilai bruto"
              value={formatCompactCurrency(summary.gross)}
              icon={Banknote}
              subtext={formatCurrency(summary.gross)}
              definition={{
                formula: "SUM(nilai_transaksi_bruto_idr) sebelum voucher dan subsidi.",
                fields: "nilai_transaksi_bruto_idr",
              }}
            />
            <KpiCard
              label="Nilai neto"
              value={formatCompactCurrency(summary.netto)}
              icon={Receipt}
              tone="accent"
              subtext={formatCurrency(summary.netto)}
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) = bruto − voucher + ongkir − subsidi.",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba.",
              }}
            />
            <KpiCard
              label="Total beban diskon"
              value={formatCompactCurrency(totalDiscount)}
              icon={TicketPercent}
              tone="warning"
              subtext={`Voucher ${formatCompactCurrency(summary.voucher)} · subsidi ${formatCompactCurrency(summary.subsidy)}`}
              definition={{
                formula: "SUM(diskon_voucher_platform_idr) + SUM(subsidi_gratis_ongkir_idr).",
                fields: "diskon_voucher_platform_idr, subsidi_gratis_ongkir_idr",
              }}
            />
            <KpiCard
              label="Beban diskon agregat"
              value={formatPercent(summary.discountBurden)}
              icon={BadgePercent}
              tone="warning"
              subtext="(voucher + subsidi) ÷ bruto, weighted"
              definition={{
                formula: "(Σ voucher + Σ subsidi) ÷ Σ bruto.",
                fields: "diskon_voucher_platform_idr, subsidi_gratis_ongkir_idr, nilai_transaksi_bruto_idr",
                note: "Bukan rata-rata rasio per baris.",
              }}
            />
            <KpiCard
              label="AOV neto"
              value={formatCompactCurrency(summary.aovNetto)}
              icon={Package}
              subtext="Per transaksi terfilter"
              definition={{
                formula: "SUM(nilai_transaksi_netto_idr) ÷ COUNT(*).",
                fields: "nilai_transaksi_netto_idr",
              }}
            />
            <KpiCard
              label="Ongkir neto pembeli"
              value={formatCompactCurrency(summary.shippingPaid)}
              icon={Truck}
              tone="success"
              subtext={`Cakupan subsidi ${formatPercent(summary.subsidyCoverage)} dari ongkir riil`}
              definition={{
                formula: "SUM(ongkos_kirim_riil_idr − subsidi_gratis_ongkir_idr).",
                fields: "ongkos_kirim_riil_idr, subsidi_gratis_ongkir_idr",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Tren nilai bruto vs neto"
              description="Nilai bruto dan neto per bulan pada sumbu yang sama."
              option={lineOption({
                categories: monthLabels,
                series: [
                  { name: "Bruto", data: monthly.map((item) => item.gross), color: CHART_COLORS.slate },
                  { name: "Neto", data: monthly.map((item) => item.netto), color: CHART_COLORS.blue, area: true },
                ],
                valueFormatter: formatCompactCurrency,
                rotateLabels: 42,
              })}
              height={300}
              onPointClick={focusFromEvent}
              table={
                <DataTable
                  columns={[
                    { key: "month", header: "Bulan", render: (row: (typeof monthly)[number]) => formatMonthKey(row.monthKey) },
                    {
                      key: "gross",
                      header: "Bruto",
                      align: "right",
                      sortValue: (row: (typeof monthly)[number]) => row.gross,
                      render: (row: (typeof monthly)[number]) => formatCurrency(row.gross),
                    },
                    {
                      key: "netto",
                      header: "Neto",
                      align: "right",
                      sortValue: (row: (typeof monthly)[number]) => row.netto,
                      render: (row: (typeof monthly)[number]) => formatCurrency(row.netto),
                    },
                  ]}
                  rows={monthly}
                  getRowKey={(row) => row.monthKey}
                  dense
                />
              }
              footer="Klik bulan untuk memfilter periode tersebut."
            />

            <ChartCard
              title="Tren voucher & subsidi ongkir"
              description="Beban voucher dan subsidi ongkir per bulan."
              option={categoryBarOption({
                categories: monthLabels,
                series: [
                  { name: "Voucher", data: monthly.map((item) => item.voucher), color: CHART_COLORS.amber },
                  { name: "Subsidi ongkir", data: monthly.map((item) => item.subsidy), color: CHART_COLORS.sky },
                ],
                stacked: true,
                valueFormatter: formatCompactCurrency,
                rotateLabels: 42,
              })}
              height={300}
              onPointClick={focusFromEvent}
              table={
                <DataTable
                  columns={[
                    { key: "month", header: "Bulan", render: (row: (typeof monthly)[number]) => formatMonthKey(row.monthKey) },
                    {
                      key: "voucher",
                      header: "Voucher",
                      align: "right",
                      sortValue: (row: (typeof monthly)[number]) => row.voucher,
                      render: (row: (typeof monthly)[number]) => formatCurrency(row.voucher),
                    },
                    {
                      key: "subsidy",
                      header: "Subsidi",
                      align: "right",
                      sortValue: (row: (typeof monthly)[number]) => row.subsidy,
                      render: (row: (typeof monthly)[number]) => formatCurrency(row.subsidy),
                    },
                  ]}
                  rows={monthly}
                  getRowKey={(row) => row.monthKey}
                  dense
                />
              }
              footer="Tooltip menampilkan total beban; nilai per bulan mengikuti filter aktif."
            />
          </div>

          <ChartCard
            title="Distribusi nilai transaksi"
            description="Jumlah transaksi per kelas nilai neto. Kelas memakai nilai neto, termasuk ongkir bersih."
            option={categoryBarOption({
              categories: valueBands.map((item) => item.label),
              series: [
                {
                  name: "Transaksi",
                  data: valueBands.map((item) => item.count),
                  color: CHART_COLORS.teal,
                },
              ],
              valueFormatter: formatNumber,
              showLabels: true,
            })}
            height={280}
            table={<DataTable columns={valueColumns} rows={valueBands} getRowKey={(row) => row.key} dense />}
            footer="AOV per kelas tersedia di tabel. Tidak ada filter klik pada histogram."
          />

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Rata-rata neto per kelas rasio diskon"
              description="Bar = rata-rata neto; garis = jumlah transaksi. Rasio memakai field yang sudah di-cap 1,5."
              option={comboBarLineOption({
                categories: ratioBins.map((item) => item.label),
                barName: "Avg neto",
                barData: ratioBins.map((item) => item.avgNetto),
                lineName: "Transaksi",
                lineData: ratioBins.map((item) => item.count),
                barColor: CHART_COLORS.violet,
                lineColor: CHART_COLORS.amber,
                barFormatter: formatCompactCurrency,
                lineFormatter: formatNumber,
                rotateLabels: 30,
              })}
              height={300}
              table={<DataTable columns={ratioColumns} rows={ratioBins} getRowKey={(row) => row.key} dense />}
              footer="Hubungan ini deskriptif; bukan bukti bahwa diskon menyebabkan nilai transaksi tertentu."
            />

            <ChartCard
              title="Komposisi metode pembayaran"
              description="Kontribusi lima metode pembayaran terhadap nilai neto atau jumlah transaksi."
              headerExtra={
                <SegmentedControl
                  label="Metrik pembayaran"
                  value={paymentMetric}
                  onChange={setPaymentMetric}
                  options={[
                    { value: "netto", label: "Neto" },
                    { value: "count", label: "Transaksi" },
                  ]}
                />
              }
              option={categoryBarOption({
                categories: paymentStats.map((item) => PAYMENT_SHORT_LABELS[item.key] ?? item.key),
                series: [
                  {
                    name: paymentMetric === "netto" ? "Nilai neto" : "Transaksi",
                    data: paymentStats.map((item) =>
                      paymentMetric === "netto" ? item.netto : item.count,
                    ),
                    color: CHART_COLORS.blue,
                  },
                ],
                horizontal: true,
                valueFormatter: paymentMetric === "netto" ? formatCompactCurrency : formatNumber,
                showLabels: true,
              })}
              height={300}
              onPointClick={(event) => {
                const payment = paymentStats[event.dataIndex ?? -1];
                if (payment) toggleFilter("payments", payment.key);
              }}
              table={
                <DataTable
                  columns={[
                    { key: "payment", header: "Metode", render: (row: GroupRow) => row.key },
                    {
                      key: "count",
                      header: "Transaksi",
                      align: "right",
                      sortValue: (row: GroupRow) => row.count,
                      render: (row: GroupRow) => formatNumber(row.count),
                    },
                    {
                      key: "netto",
                      header: "Neto",
                      align: "right",
                      sortValue: (row: GroupRow) => row.netto,
                      render: (row: GroupRow) => formatCurrency(row.netto),
                    },
                    {
                      key: "share",
                      header: "Pangsa neto",
                      align: "right",
                      sortValue: (row: GroupRow) => row.nettoShare,
                      render: (row: GroupRow) => formatPercent(row.nettoShare, 1),
                    },
                  ]}
                  rows={paymentStats}
                  getRowKey={(row) => row.key}
                  dense
                />
              }
              footer="Label tampilan diringkas; nilai filter tetap memakai label asli dataset."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <ChartCard
              title="Distribusi indeks sensitivitas ongkir"
              description="Sebaran transaksi berdasarkan indeks_sensitivitas_ongkir (0–1) dalam 10 bin."
              option={categoryBarOption({
                categories: sensitivity.map((item) => item.name),
                series: [
                  {
                    name: "Transaksi",
                    data: sensitivity.map((item) => item.value),
                    color: CHART_COLORS.sky,
                  },
                ],
                valueFormatter: formatNumber,
                rotateLabels: 30,
              })}
              height={280}
              table={
                <DataTable
                  columns={[
                    { key: "bin", header: "Bin indeks", render: (row: { name: string }) => row.name },
                    {
                      key: "count",
                      header: "Transaksi",
                      align: "right",
                      render: (row: { value: number }) => formatNumber(row.value),
                    },
                  ]}
                  rows={sensitivity}
                  getRowKey={(row) => row.name}
                  dense
                />
              }
              footer="Indeks sensitivitas adalah field dataset; tidak dihitung ulang oleh dashboard."
            />

            <ChartCard
              title="Ongkir ditanggung vs nilai neto"
              description="Setiap titik adalah satu transaksi. Warna membedakan repeat order; ukuran mengikuti jumlah data."
              option={groupedScatterOption({
                series: [
                  {
                    name: "Repeat order",
                    data: scatter.repeat.map((point) => [point.x, point.y]),
                    color: CHART_COLORS.emerald,
                  },
                  {
                    name: "Bukan repeat",
                    data: scatter.notRepeat.map((point) => [point.x, point.y]),
                    color: CHART_COLORS.blue,
                  },
                ],
                xName: "Ongkir ditanggung pembeli",
                yName: "Nilai neto",
                xFormatter: formatCompactCurrency,
                yFormatter: formatCompactCurrency,
                large: true,
              })}
              height={280}
              table={
                <DataTable
                  columns={[
                    { key: "group", header: "Kelompok", render: (row: { group: string }) => row.group },
                    {
                      key: "count",
                      header: "Transaksi",
                      align: "right",
                      render: (row: { count: number }) => formatNumber(row.count),
                    },
                    {
                      key: "avgShipping",
                      header: "Avg ongkir",
                      align: "right",
                      render: (row: { avgShipping: number }) => formatCurrency(row.avgShipping),
                    },
                    {
                      key: "avgNetto",
                      header: "Avg neto",
                      align: "right",
                      render: (row: { avgNetto: number }) => formatCurrency(row.avgNetto),
                    },
                  ]}
                  rows={[
                    {
                      group: "Repeat order",
                      count: scatter.repeat.length,
                      avgShipping:
                        scatter.repeat.reduce((sum, point) => sum + point.x, 0) /
                        (scatter.repeat.length || 1),
                      avgNetto:
                        scatter.repeat.reduce((sum, point) => sum + point.y, 0) /
                        (scatter.repeat.length || 1),
                    },
                    {
                      group: "Bukan repeat",
                      count: scatter.notRepeat.length,
                      avgShipping:
                        scatter.notRepeat.reduce((sum, point) => sum + point.x, 0) /
                        (scatter.notRepeat.length || 1),
                      avgNetto:
                        scatter.notRepeat.reduce((sum, point) => sum + point.y, 0) /
                        (scatter.notRepeat.length || 1),
                    },
                  ]}
                  getRowKey={(row) => row.group}
                  dense
                />
              }
              footer="Tabel fallback berisi agregat per kelompok, bukan 10.000 titik mentah."
            />
          </div>

          <ChartCard
            title="Beban diskon vs AOV per kategori"
            description="Sumbu x = beban diskon agregat; sumbu y = AOV neto; ukuran gelembung = nilai neto kategori."
            option={bubbleScatterOption({
              points: bubblePoints,
              xName: "Beban diskon",
              yName: "AOV neto",
              xFormatter: (value) => formatPercent(value / 100, 1),
              yFormatter: formatCompactCurrency,
              color: CHART_COLORS.amber,
              quadrants: {
                x: summary.discountBurden * 100,
                y: summary.aovNetto,
              },
            })}
            height={340}
            onPointClick={(event) => {
              if (event.name) toggleFilter("categories", event.name);
            }}
            table={
              <DataTable
                columns={[
                  { key: "category", header: "Kategori", render: (row: GroupRow) => row.key },
                  {
                    key: "burden",
                    header: "Beban diskon",
                    align: "right",
                    sortValue: (row: GroupRow) => row.discountBurden,
                    render: (row: GroupRow) => formatPercent(row.discountBurden, 1),
                  },
                  {
                    key: "aov",
                    header: "AOV neto",
                    align: "right",
                    sortValue: (row: GroupRow) => row.aovNetto,
                    render: (row: GroupRow) => formatCurrency(row.aovNetto),
                  },
                  {
                    key: "netto",
                    header: "Neto",
                    align: "right",
                    sortValue: (row: GroupRow) => row.netto,
                    render: (row: GroupRow) => formatCurrency(row.netto),
                  },
                ]}
                rows={categoryStats}
                getRowKey={(row) => row.key}
                dense
              />
            }
            footer="Garis kuadran adalah rata-rata hasil filter, bukan target benchmark. Klik gelembung untuk memfilter kategori."
          />
        </>
      )}
    </DashboardPage>
  );
}
