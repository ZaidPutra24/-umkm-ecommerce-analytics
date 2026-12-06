"use client";

import {
  BadgePercent,
  Layers,
  MapPin,
  ReceiptText,
  ShoppingBag,
  Star,
  Truck,
  UserMinus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ChartCard } from "@/components/dashboard/chart-card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { NoResults } from "@/components/dashboard/no-results";
import { DashboardPage, PageBanner } from "@/components/dashboard/page-header";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/tables/data-table";
import { groupStats, summarize } from "@/lib/data/aggregate";
import { useFilters } from "@/lib/filters/filter-context";
import { useData } from "@/lib/data/data-provider";
import {
  CHURN_COLORS,
  CHURN_ORDER,
} from "@/lib/constants";
import { CHART_COLORS } from "@/lib/charts/theme";
import {
  categoryBarOption,
  comboBarLineOption,
  donutOption,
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

export default function OverviewPage() {
  const { filtered, toggleFilter, setDateRange } = useFilters();
  const { meta } = useData();
  const [platformMetric, setPlatformMetric] = useState<Metric>("netto");

  const summary = useMemo(() => summarize(filtered), [filtered]);

  const monthly = useMemo(() => {
    const map = new Map<string, { count: number; netto: number }>();
    for (const row of filtered) {
      const current = map.get(row.monthKey) ?? { count: 0, netto: 0 };
      current.count += 1;
      current.netto += row.netto;
      map.set(row.monthKey, current);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, value]) => ({ monthKey, ...value }));
  }, [filtered]);

  const categoryStats = useMemo(
    () => groupStats(filtered, (row) => row.category),
    [filtered],
  );
  const platformStats = useMemo(
    () => groupStats(filtered, (row) => row.platform),
    [filtered],
  );
  const churnStats = useMemo(() => {
    const stats = groupStats(filtered, (row) => row.churnRisk);
    return CHURN_ORDER.map((key) => stats.find((item) => item.key === key)).filter(
      (item): item is GroupRow => item !== undefined,
    );
  }, [filtered]);
  const provinceStats = useMemo(
    () => groupStats(filtered, (row) => row.buyerProvince).slice(0, 10),
    [filtered],
  );
  const regionStats = useMemo(
    () => groupStats(filtered, (row) => row.region).sort((a, b) => b.lateRate - a.lateRate),
    [filtered],
  );

  const partialMonths = new Set(meta?.partialMonths ?? []);
  const monthLabels = monthly.map(
    (item) => `${formatMonthKey(item.monthKey, true)}${partialMonths.has(item.monthKey) ? "*" : ""}`,
  );

  const focusMonth = (monthKey: string) => {
    const year = monthKey.slice(0, 4);
    const month = monthKey.slice(5, 7);
    const days = new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
    setDateRange(`${monthKey}-01`, `${monthKey}-${String(days).padStart(2, "0")}`);
  };

  const topCategory = categoryStats[0];
  const topPlatform = platformStats[0];
  const riskiestRegion = regionStats[0];
  const topChurn = [...churnStats].sort((a, b) => b.count - a.count)[0];

  const monthlyColumns: DataTableColumn<(typeof monthly)[number]>[] = [
    {
      key: "month",
      header: "Bulan",
      sortValue: (row) => row.monthKey,
      render: (row) => formatMonthKey(row.monthKey),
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

  const categoryColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Kategori", render: (row) => row.key },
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
      key: "count",
      header: "Transaksi",
      align: "right",
      sortValue: (row) => row.count,
      render: (row) => formatNumber(row.count),
    },
  ];

  const platformColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Platform", render: (row) => row.key },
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
      key: "aov",
      header: "AOV",
      align: "right",
      sortValue: (row) => row.aovNetto,
      render: (row) => formatCurrency(row.aovNetto),
    },
  ];

  const churnColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Kategori churn", render: (row) => row.key },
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
  ];

  const provinceColumns: DataTableColumn<GroupRow>[] = [
    { key: "key", header: "Provinsi pembeli", render: (row) => row.key },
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
  ];

  return (
    <DashboardPage
      title="Overview"
      badge={
        <Badge variant="outline" className="gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Snapshot historis
        </Badge>
      }
      description="Ringkasan kesehatan transaksi UMKM: nilai neto, repeat order, keterlambatan pengiriman, rating, dan risiko churn — semuanya mengikuti filter global."
      actions={
        <SegmentedControl
          label="Metrik platform"
          value={platformMetric}
          onChange={setPlatformMetric}
          options={[
            { value: "netto", label: "Nilai neto" },
            { value: "count", label: "Transaksi" },
          ]}
        />
      }
    >
      {filtered.length === 0 ? (
        <NoResults />
      ) : (
        <>
          <PageBanner>
            Nilai neto = bruto − voucher + ongkir riil − subsidi ongkir. Angka ini termasuk ongkir
            bersih yang dibayar pembeli, <strong>bukan laba</strong>. Oktober 2026 bertanda (*)
            adalah bulan parsial.
          </PageBanner>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label="Jumlah transaksi"
              value={formatNumber(summary.count)}
              icon={ReceiptText}
              subtext={
                <>
                  {monthly.length} bulan terpilih dari {meta?.monthCount ?? 33} bulan dataset
                </>
              }
              definition={{
                formula: "COUNT(*) setelah seluruh filter global diterapkan.",
                fields: "transaksi_id",
              }}
            />
            <KpiCard
              label="Nilai transaksi neto"
              value={formatCompactCurrency(summary.netto)}
              icon={ShoppingBag}
              tone="accent"
              subtext={`AOV neto ${formatCurrency(summary.aovNetto)}`}
              definition={{
                formula:
                  "SUM(nilai_transaksi_netto_idr). Neto = bruto − voucher + ongkir riil − subsidi.",
                fields: "nilai_transaksi_netto_idr",
                note: "Termasuk ongkir bersih; bukan laba atau pendapatan produk.",
              }}
            />
            <KpiCard
              label="Repeat order rate"
              value={formatPercent(summary.repeatRate)}
              icon={Users}
              tone="success"
              subtext={`${formatNumber(filtered.filter((row) => row.repeatOrder === "Ya").length)} transaksi bertanda "Ya"`}
              definition={{
                formula: "COUNT(status_repeat_order = 'Ya') ÷ COUNT(*).",
                fields: "status_repeat_order",
                note: "Level transaksi; dataset tidak memiliki customer ID.",
              }}
            />
            <KpiCard
              label="Late delivery rate"
              value={formatPercent(summary.lateRate)}
              icon={Truck}
              tone="warning"
              subtext={`${formatNumber(filtered.filter((row) => row.deliveryStatus === "Terlambat Kritis >3 Hari").length)} keterlambatan kritis`}
              definition={{
                formula:
                  "COUNT(status_keterlambatan_pengiriman ≠ 'Tepat Waktu') ÷ COUNT(*).",
                fields: "status_keterlambatan_pengiriman",
              }}
            />
            <KpiCard
              label="Rata-rata rating"
              value={`${formatDecimal(summary.avgRating, 2)} / 5`}
              icon={Star}
              tone="warning"
              subtext={`${formatPercent(summary.lowRatingRate)} transaksi rating 1–2`}
              definition={{
                formula: "AVG(rating_produk) sederhana per transaksi.",
                fields: "rating_produk",
                note: "Rating sangat terkait status keterlambatan pengiriman.",
              }}
            />
            <KpiCard
              label="High/critical churn"
              value={formatPercent(summary.highChurnShare)}
              icon={UserMinus}
              tone="danger"
              subtext={`${formatNumber(
                filtered.filter(
                  (row) => row.churnRisk === "Tinggi" || row.churnRisk === "Kritis",
                ).length,
              )} transaksi kategori Tinggi + Kritis`}
              definition={{
                formula:
                  "(COUNT(kategori_risiko_churn = 'Tinggi') + COUNT('Kritis')) ÷ COUNT(*).",
                fields: "kategori_risiko_churn",
                note: "Kategori field dataset, bukan prediksi model.",
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              className="xl:col-span-2"
              title="Tren bulanan transaksi & nilai neto"
              description="Jumlah transaksi (bar) dan nilai neto (garis) per bulan. Klik bulan untuk memfilter periode tersebut."
              height={300}
              option={comboBarLineOption({
                categories: monthLabels,
                barName: "Transaksi",
                barData: monthly.map((item) => item.count),
                lineName: "Nilai neto",
                lineData: monthly.map((item) => item.netto),
                barColor: CHART_COLORS.blue,
                lineColor: CHART_COLORS.amber,
              })}
              onPointClick={(event) => {
                const item = monthly[event.dataIndex ?? -1];
                if (item) focusMonth(item.monthKey);
              }}
              table={<DataTable columns={monthlyColumns} rows={monthly} getRowKey={(row) => row.monthKey} dense />}
              footer="* Bulan parsial: Oktober 2026 hanya mencakup sampai 22 Oktober."
            />

            <ChartCard
              title="Pangsa platform"
              description="Kontribusi platform terhadap nilai neto atau jumlah transaksi."
              height={300}
              headerExtra={
                <SegmentedControl
                  label="Metrik platform"
                  value={platformMetric}
                  onChange={setPlatformMetric}
                  options={[
                    { value: "netto", label: "Neto" },
                    { value: "count", label: "Jumlah" },
                  ]}
                />
              }
              option={donutOption({
                data: platformStats.map((item) => ({
                  name: item.key,
                  value: platformMetric === "netto" ? item.netto : item.count,
                })),
                centerValue:
                  platformMetric === "netto"
                    ? formatCompactCurrency(summary.netto)
                    : formatNumber(summary.count),
                centerLabel: platformMetric === "netto" ? "total neto" : "transaksi",
                valueFormatter:
                  platformMetric === "netto" ? formatCompactCurrency : formatNumber,
                legendPosition: "bottom",
              })}
              onPointClick={(event) => {
                if (event.name) toggleFilter("platforms", event.name);
              }}
              table={<DataTable columns={platformColumns} rows={platformStats} getRowKey={(row) => row.key} dense />}
              footer="Klik irisan untuk memfilter platform. Label WhatsApp Business & Instagram Shop adalah satu kanal gabungan."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <ChartCard
              title="Nilai neto per kategori"
              description="Tujuh kategori produk, diurutkan berdasarkan nilai neto."
              option={categoryBarOption({
                categories: categoryStats.map((item) => item.key),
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
              footer="Klik batang untuk memfilter kategori."
            />

            <ChartCard
              title="Distribusi risiko churn"
              description="Empat kategori churn field dataset, dihitung per transaksi."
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
              table={<DataTable columns={churnColumns} rows={churnStats} getRowKey={(row) => row.key} dense />}
              footer="Churn adalah klasifikasi pada dataset, bukan prediksi."
            />

            <ChartCard
              title="Top 10 provinsi pembeli"
              description="Kontribusi nilai neto per provinsi pembeli."
              option={categoryBarOption({
                categories: provinceStats.map((item) => item.key),
                series: [
                  {
                    name: "Nilai neto",
                    data: provinceStats.map((item) => item.netto),
                    color: CHART_COLORS.violet,
                  },
                ],
                horizontal: true,
                valueFormatter: formatCompactCurrency,
              })}
              height={300}
              onPointClick={(event) => {
                if (event.name) toggleFilter("buyerProvinces", event.name);
              }}
              table={<DataTable columns={provinceColumns} rows={provinceStats} getRowKey={(row) => row.key} dense />}
              footer={`Menampilkan 10 dari ${new Set(filtered.map((row) => row.buyerProvince)).size} provinsi pembeli pada filter aktif.`}
            />
          </div>

          <div>
            <SectionHeading
              title="Sorotan data"
              description="Empat pembacaan cepat dari hasil filter aktif. Deskriptif, bukan klaim kausal."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <InsightCard
                icon={Layers}
                title="Kategori neto terbesar"
                value={topCategory?.key ?? "—"}
                detail={
                  topCategory
                    ? `${formatCompactCurrency(topCategory.netto)} · ${formatPercent(topCategory.nettoShare, 1)} dari neto terfilter`
                    : "—"
                }
              />
              <InsightCard
                icon={BadgePercent}
                title="Platform neto terbesar"
                value={topPlatform?.key ?? "—"}
                detail={
                  topPlatform
                    ? `${formatCompactCurrency(topPlatform.netto)} · ${formatPercent(topPlatform.nettoShare, 1)} dari neto terfilter`
                    : "—"
                }
              />
              <InsightCard
                icon={MapPin}
                title="Wilayah late rate tertinggi"
                value={riskiestRegion?.key ?? "—"}
                detail={
                  riskiestRegion
                    ? `${formatPercent(riskiestRegion.lateRate)} · ${formatDecimal(
                        (riskiestRegion.lateRate - summary.lateRate) * 100,
                        1,
                      )} pp vs rata-rata`
                    : "—"
                }
              />
              <InsightCard
                icon={UserMinus}
                title="Kategori churn terbesar"
                value={topChurn?.key ?? "—"}
                detail={
                  topChurn
                    ? `${formatNumber(topChurn.count)} transaksi · ${formatPercent(topChurn.countShare, 1)} dari terfilter`
                    : "—"
                }
              />
            </div>
          </div>
        </>
      )}
    </DashboardPage>
  );
}

function InsightCard({
  icon: Icon,
  title,
  value,
  detail,
}: {
  icon: LucideIcon;
  title: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-card">
      <div className="flex items-center gap-2 text-slate-500">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-slate-500">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <p className="text-[11px] font-medium uppercase tracking-wide">{title}</p>
      </div>
      <p className="mt-2 text-sm font-semibold leading-5 text-foreground">{value}</p>
      <p className="mt-1 text-[11px] leading-4 text-slate-500">{detail}</p>
    </div>
  );
}
