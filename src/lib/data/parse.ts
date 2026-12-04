import Papa from "papaparse";
import { ageGroupOf } from "@/lib/constants";
import type { Meta, Transaction } from "@/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const DATA_URL = `${BASE_PATH}/data/umkm-transactions.csv`;
export const META_URL = `${BASE_PATH}/data/meta.json`;

const EXPECTED_COLUMNS = 24;
const EXPECTED_ROWS = 10000;

function toNumber(value: string | undefined, field: string, id: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Nilai numerik tidak valid pada ${field} untuk ${id}`);
  }
  return parsed;
}

export function parseTransactions(csvText: string): Transaction[] {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
  });

  if (parsed.errors.length > 0) {
    throw new Error(`CSV gagal diparse: ${parsed.errors[0]?.message ?? "kesalahan tidak diketahui"}`);
  }
  const headers = parsed.meta.fields ?? [];
  if (headers.length !== EXPECTED_COLUMNS) {
    throw new Error(`Kolom payload tidak sesuai: ${headers.length} dari ${EXPECTED_COLUMNS}`);
  }
  if (parsed.data.length !== EXPECTED_ROWS) {
    throw new Error(`Jumlah baris payload tidak sesuai: ${parsed.data.length} dari ${EXPECTED_ROWS}`);
  }

  return parsed.data.map((row) => {
    const id = row.transaksi_id ?? "";
    const timestamp = row.timestamp_transaksi ?? "";
    if (!id || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(timestamp)) {
      throw new Error(`Baris tidak valid: ${id || "(tanpa id)"}`);
    }
    const year = Number(timestamp.slice(0, 4));
    const month = Number(timestamp.slice(5, 7));
    const day = Number(timestamp.slice(8, 10));
    const hour = Number(timestamp.slice(11, 13));
    const age = toNumber(row.usia_pembeli, "usia_pembeli", id);
    const shipping = toNumber(row.ongkos_kirim_riil_idr, "ongkos_kirim_riil_idr", id);
    const shippingSubsidy = toNumber(
      row.subsidi_gratis_ongkir_idr,
      "subsidi_gratis_ongkir_idr",
      id,
    );

    return {
      id,
      timestamp,
      date: timestamp.slice(0, 10),
      year,
      month,
      monthKey: timestamp.slice(0, 7),
      hour,
      dayOfWeek: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
      category: row.kategori_produk ?? "",
      platform: row.platform_ecommerce ?? "",
      payment: row.metode_pembayaran ?? "",
      age,
      ageGroup: ageGroupOf(age),
      gender: row.gender_pembeli ?? "",
      gross: toNumber(row.nilai_transaksi_bruto_idr, "nilai_transaksi_bruto_idr", id),
      netto: toNumber(row.nilai_transaksi_netto_idr, "nilai_transaksi_netto_idr", id),
      voucher: toNumber(row.diskon_voucher_platform_idr, "diskon_voucher_platform_idr", id),
      shipping,
      shippingSubsidy,
      shippingPaid: shipping - shippingSubsidy,
      discountRatio: toNumber(row.rasio_efektivitas_diskon, "rasio_efektivitas_diskon", id),
      shippingSensitivity: toNumber(
        row.indeks_sensitivitas_ongkir,
        "indeks_sensitivitas_ongkir",
        id,
      ),
      sellerProvince: row.provinsi_penjual ?? "",
      buyerProvince: row.provinsi_pembeli ?? "",
      region: row.wilayah_pengiriman ?? "",
      courier: row.layanan_ekspedisi ?? "",
      durationDays: toNumber(row.durasi_pengiriman_hari, "durasi_pengiriman_hari", id),
      deliveryStatus: row.status_keterlambatan_pengiriman ?? "",
      rating: toNumber(row.rating_produk, "rating_produk", id),
      repeatOrder: row.status_repeat_order ?? "",
      loyaltyScore: toNumber(row.skor_loyalitas_pelanggan, "skor_loyalitas_pelanggan", id),
      churnRisk: row.kategori_risiko_churn ?? "",
    };
  });
}

export interface LoadedData {
  rows: Transaction[];
  meta: Meta;
}

let cache: Promise<LoadedData> | null = null;

export function clearDataCache(): void {
  cache = null;
}

export function loadData(): Promise<LoadedData> {
  if (cache) return cache;
  cache = (async () => {
    const [csvResponse, metaResponse] = await Promise.all([fetch(DATA_URL), fetch(META_URL)]);
    if (!csvResponse.ok) {
      throw new Error(`Payload transaksi gagal dimuat (HTTP ${csvResponse.status}).`);
    }
    if (!metaResponse.ok) {
      throw new Error(`Metadata dataset gagal dimuat (HTTP ${metaResponse.status}).`);
    }
    const [csvText, metaText] = await Promise.all([csvResponse.text(), metaResponse.text()]);
    const rows = parseTransactions(csvText);
    const meta = JSON.parse(metaText) as Meta;
    return { rows, meta };
  })();
  cache.catch(() => {
    cache = null;
  });
  return cache;
}
