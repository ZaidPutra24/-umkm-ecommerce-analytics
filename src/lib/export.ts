import Papa from "papaparse";
import type { Transaction } from "@/types";

export interface CsvColumn {
  key: string;
  label: string;
  value: (row: Transaction) => string | number;
}

const CORE_COLUMNS: CsvColumn[] = [
  { key: "transaksi_id", label: "transaksi_id", value: (row) => row.id },
  { key: "timestamp_transaksi", label: "timestamp_transaksi", value: (row) => row.timestamp },
  { key: "kategori_produk", label: "kategori_produk", value: (row) => row.category },
  { key: "platform_ecommerce", label: "platform_ecommerce", value: (row) => row.platform },
  { key: "metode_pembayaran", label: "metode_pembayaran", value: (row) => row.payment },
  { key: "usia_pembeli", label: "usia_pembeli", value: (row) => row.age },
  { key: "gender_pembeli", label: "gender_pembeli", value: (row) => row.gender },
  {
    key: "nilai_transaksi_bruto_idr",
    label: "nilai_transaksi_bruto_idr",
    value: (row) => row.gross,
  },
  {
    key: "nilai_transaksi_netto_idr",
    label: "nilai_transaksi_netto_idr",
    value: (row) => row.netto,
  },
  {
    key: "diskon_voucher_platform_idr",
    label: "diskon_voucher_platform_idr",
    value: (row) => row.voucher,
  },
  {
    key: "ongkos_kirim_riil_idr",
    label: "ongkos_kirim_riil_idr",
    value: (row) => row.shipping,
  },
  {
    key: "subsidi_gratis_ongkir_idr",
    label: "subsidi_gratis_ongkir_idr",
    value: (row) => row.shippingSubsidy,
  },
  {
    key: "rasio_efektivitas_diskon",
    label: "rasio_efektivitas_diskon",
    value: (row) => row.discountRatio,
  },
  {
    key: "indeks_sensitivitas_ongkir",
    label: "indeks_sensitivitas_ongkir",
    value: (row) => row.shippingSensitivity,
  },
  { key: "provinsi_penjual", label: "provinsi_penjual", value: (row) => row.sellerProvince },
  { key: "provinsi_pembeli", label: "provinsi_pembeli", value: (row) => row.buyerProvince },
  { key: "wilayah_pengiriman", label: "wilayah_pengiriman", value: (row) => row.region },
  { key: "layanan_ekspedisi", label: "layanan_ekspedisi", value: (row) => row.courier },
  {
    key: "durasi_pengiriman_hari",
    label: "durasi_pengiriman_hari",
    value: (row) => row.durationDays,
  },
  {
    key: "status_keterlambatan_pengiriman",
    label: "status_keterlambatan_pengiriman",
    value: (row) => row.deliveryStatus,
  },
  { key: "rating_produk", label: "rating_produk", value: (row) => row.rating },
  { key: "status_repeat_order", label: "status_repeat_order", value: (row) => row.repeatOrder },
  {
    key: "skor_loyalitas_pelanggan",
    label: "skor_loyalitas_pelanggan",
    value: (row) => row.loyaltyScore,
  },
  {
    key: "kategori_risiko_churn",
    label: "kategori_risiko_churn",
    value: (row) => row.churnRisk,
  },
];

export function buildCsv(columns: CsvColumn[], rows: Transaction[]): string {
  const csv = Papa.unparse(
    {
      fields: columns.map((column) => column.label),
      data: rows.map((row) => columns.map((column) => column.value(row))),
    },
    { newline: "\n", escapeFormulae: true, quotes: false },
  );
  return `\uFEFF${csv}`;
}

export function downloadFile(content: string, filename: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function exportTransactions(rows: Transaction[], from: string, to: string): void {
  const csv = buildCsv(CORE_COLUMNS, rows);
  downloadFile(csv, `umkm-analytics_${from}_${to}.csv`, "text/csv;charset=utf-8");
}

export const EXPLORER_COLUMNS: CsvColumn[] = [
  { key: "transaksi_id", label: "transaksi_id", value: (row) => row.id },
  { key: "timestamp_transaksi", label: "timestamp_transaksi", value: (row) => row.timestamp },
  { key: "kategori_produk", label: "kategori_produk", value: (row) => row.category },
  { key: "platform_ecommerce", label: "platform_ecommerce", value: (row) => row.platform },
  { key: "provinsi_penjual", label: "provinsi_penjual", value: (row) => row.sellerProvince },
  { key: "provinsi_pembeli", label: "provinsi_pembeli", value: (row) => row.buyerProvince },
  {
    key: "nilai_transaksi_bruto_idr",
    label: "nilai_transaksi_bruto_idr",
    value: (row) => row.gross,
  },
  {
    key: "nilai_transaksi_netto_idr",
    label: "nilai_transaksi_netto_idr",
    value: (row) => row.netto,
  },
  { key: "metode_pembayaran", label: "metode_pembayaran", value: (row) => row.payment },
  {
    key: "durasi_pengiriman_hari",
    label: "durasi_pengiriman_hari",
    value: (row) => row.durationDays,
  },
  { key: "rating_produk", label: "rating_produk", value: (row) => row.rating },
  { key: "status_repeat_order", label: "status_repeat_order", value: (row) => row.repeatOrder },
  {
    key: "kategori_risiko_churn",
    label: "kategori_risiko_churn",
    value: (row) => row.churnRisk,
  },
];

export function exportExplorer(rows: Transaction[], from: string, to: string): void {
  const csv = buildCsv(EXPLORER_COLUMNS, rows);
  downloadFile(csv, `umkm-transactions_${from}_${to}.csv`, "text/csv;charset=utf-8");
}
