/**
 * Build-time data preparation.
 *
 * The source CSV is the single source of truth. This script never edits it.
 * It validates the raw file, then projects the 24 dashboard attributes into a
 * compact CSV that ships in `public/data/`. The five excluded attributes
 * (review text, review length, review word count, chain-of-thought reasoning,
 * posterior confidence) are never written to the public payload.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Papa from "papaparse";

const ROOT = process.cwd();
const SOURCE = path.join(
  ROOT,
  "data/raw/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv",
);
const OUTPUT_DIR = path.join(ROOT, "public/data");
const OUTPUT_CSV = path.join(OUTPUT_DIR, "umkm-transactions.csv");
const OUTPUT_META = path.join(OUTPUT_DIR, "meta.json");

const SOURCE_SHA256 =
  "8916CF2CF6966FD00B2A6C4BEC9745FBEDC7EDA9A430D2DC61031F822D9A04D3";

const SOURCE_COLUMNS = [
  "transaksi_id",
  "kategori_produk",
  "platform_ecommerce",
  "provinsi_penjual",
  "provinsi_pembeli",
  "wilayah_pengiriman",
  "nilai_transaksi_bruto_idr",
  "diskon_voucher_platform_idr",
  "ongkos_kirim_riil_idr",
  "subsidi_gratis_ongkir_idr",
  "nilai_transaksi_netto_idr",
  "metode_pembayaran",
  "layanan_ekspedisi",
  "durasi_pengiriman_hari",
  "status_keterlambatan_pengiriman",
  "rating_produk",
  "status_repeat_order",
  "usia_pembeli",
  "gender_pembeli",
  "teks_ulasan_konsumen",
  "panjang_karakter_ulasan",
  "jumlah_kata_ulasan",
  "timestamp_transaksi",
  "indeks_sensitivitas_ongkir",
  "skor_loyalitas_pelanggan",
  "kategori_risiko_churn",
  "rasio_efektivitas_diskon",
  "penalaran_konsumen_cot",
  "posterior_confidence",
];

/** Exactly the attributes permitted in the dashboard and public payload. */
const PUBLIC_COLUMNS = [
  "transaksi_id",
  "timestamp_transaksi",
  "kategori_produk",
  "platform_ecommerce",
  "metode_pembayaran",
  "usia_pembeli",
  "gender_pembeli",
  "nilai_transaksi_bruto_idr",
  "nilai_transaksi_netto_idr",
  "diskon_voucher_platform_idr",
  "ongkos_kirim_riil_idr",
  "subsidi_gratis_ongkir_idr",
  "rasio_efektivitas_diskon",
  "indeks_sensitivitas_ongkir",
  "provinsi_penjual",
  "provinsi_pembeli",
  "wilayah_pengiriman",
  "layanan_ekspedisi",
  "durasi_pengiriman_hari",
  "status_keterlambatan_pengiriman",
  "rating_produk",
  "status_repeat_order",
  "skor_loyalitas_pelanggan",
  "kategori_risiko_churn",
];

function fail(message) {
  console.error(`\n[data:prepare] FAILED — ${message}\n`);
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

function numeric(row, key) {
  return Number(row[key]);
}

function main() {
  assert(fs.existsSync(SOURCE), `source CSV not found at ${SOURCE}`);

  const buffer = fs.readFileSync(SOURCE);
  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex").toUpperCase();
  assert(
    sha256 === SOURCE_SHA256,
    `source checksum mismatch. expected ${SOURCE_SHA256}, got ${sha256}`,
  );

  const parsed = Papa.parse(buffer.toString("utf8"), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  assert(parsed.errors.length === 0, `CSV parse errors: ${JSON.stringify(parsed.errors.slice(0, 3))}`);

  const rows = parsed.data;
  const headers = parsed.meta.fields ?? [];
  assert(rows.length === 10000, `expected 10.000 rows, got ${rows.length}`);
  assert(headers.length === 29, `expected 29 columns, got ${headers.length}`);
  assert(
    JSON.stringify(headers) === JSON.stringify(SOURCE_COLUMNS),
    "source column order/names do not match the documented schema",
  );

  const ids = new Set();
  let nettoMismatch = 0;
  let ratioMismatch = 0;
  let nettoAboveGross = 0;
  let cappedRatio = 0;
  let ratioAboveOne = 0;
  let zeroDiscount = 0;
  let subsidyAboveShipping = 0;
  let voucherAboveGross = 0;
  let charLengthMismatch = 0;
  let wordCountMismatch = 0;
  const reviewTexts = new Set();
  const monthCounts = new Map();
  const provinces = new Set();
  const categories = new Set();
  const platforms = new Set();
  const payments = new Set();
  const couriers = new Set();
  const delays = new Set();
  const churns = new Set();
  const totals = {
    gross: 0,
    voucher: 0,
    shipping: 0,
    subsidy: 0,
    netto: 0,
  };

  for (const row of rows) {
    assert(row.transaksi_id, "empty transaksi_id found");
    ids.add(row.transaksi_id);
    for (const key of PUBLIC_COLUMNS) {
      assert(
        row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== "",
        `missing value for ${key} in ${row.transaksi_id}`,
      );
    }

    const gross = numeric(row, "nilai_transaksi_bruto_idr");
    const voucher = numeric(row, "diskon_voucher_platform_idr");
    const shipping = numeric(row, "ongkos_kirim_riil_idr");
    const subsidy = numeric(row, "subsidi_gratis_ongkir_idr");
    const netto = numeric(row, "nilai_transaksi_netto_idr");
    const ratio = numeric(row, "rasio_efektivitas_diskon");
    const rawDiscountRatio = (voucher + subsidy) / gross;
    const expectedRatio = Math.min(rawDiscountRatio, 1.5);
    const rating = numeric(row, "rating_produk");
    const age = numeric(row, "usia_pembeli");

    assert(Number.isFinite(gross) && gross >= 0, `invalid gross for ${row.transaksi_id}`);
    assert(Number.isFinite(netto) && netto >= 0, `invalid netto for ${row.transaksi_id}`);
    assert(rating >= 1 && rating <= 5, `invalid rating for ${row.transaksi_id}`);
    assert(age >= 17 && age <= 60, `invalid age for ${row.transaksi_id}`);
    assert(subsidy <= shipping, `subsidy exceeds shipping for ${row.transaksi_id}`);
    assert(voucher <= gross, `voucher exceeds gross for ${row.transaksi_id}`);

    if (Math.abs(netto - (gross - voucher + shipping - subsidy)) > 0.5) nettoMismatch += 1;
    if (Math.abs(ratio - expectedRatio) > 0.00005) ratioMismatch += 1;
    if (netto > gross) nettoAboveGross += 1;
    if (voucher + subsidy === 0) zeroDiscount += 1;
    if (ratio > 1) ratioAboveOne += 1;
    if (rawDiscountRatio > 1.5) cappedRatio += 1;
    if (subsidy > shipping) subsidyAboveShipping += 1;
    if (voucher > gross) voucherAboveGross += 1;

    const text = row.teks_ulasan_konsumen ?? "";
    reviewTexts.add(text);
    if (text.length !== numeric(row, "panjang_karakter_ulasan")) charLengthMismatch += 1;
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    if (words !== numeric(row, "jumlah_kata_ulasan")) wordCountMismatch += 1;

    const month = row.timestamp_transaksi.slice(0, 7);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);

    provinces.add(row.provinsi_penjual);
    provinces.add(row.provinsi_pembeli);
    categories.add(row.kategori_produk);
    platforms.add(row.platform_ecommerce);
    payments.add(row.metode_pembayaran);
    couriers.add(row.layanan_ekspedisi);
    delays.add(row.status_keterlambatan_pengiriman);
    churns.add(row.kategori_risiko_churn);

    totals.gross += gross;
    totals.voucher += voucher;
    totals.shipping += shipping;
    totals.subsidy += subsidy;
    totals.netto += netto;
  }

  assert(ids.size === 10000, `duplicate transaksi_id detected: ${10000 - ids.size}`);
  assert(nettoMismatch === 0, `netto formula mismatch in ${nettoMismatch} rows`);
  assert(
    ratioMismatch === 0,
    `discount ratio formula mismatch in ${ratioMismatch} rows (expected min(discount/gross, 1.5))`,
  );
  assert(subsidyAboveShipping === 0, "subsidy > shipping rows found");
  assert(voucherAboveGross === 0, "voucher > gross rows found");
  assert(charLengthMismatch === 0, "review character length mismatch rows found");
  assert(wordCountMismatch === 0, "review word count mismatch rows found");
  assert(provinces.size === 38, `expected 38 provinces, got ${provinces.size}`);
  assert(categories.size === 7, `expected 7 categories, got ${categories.size}`);
  assert(platforms.size === 5, `expected 5 platforms, got ${platforms.size}`);
  assert(payments.size === 5, `expected 5 payment methods, got ${payments.size}`);
  assert(couriers.size === 7, `expected 7 couriers, got ${couriers.size}`);
  assert(delays.size === 3, `expected 3 delivery statuses, got ${delays.size}`);
  assert(churns.size === 4, `expected 4 churn categories, got ${churns.size}`);

  const dates = rows.map((row) => row.timestamp_transaksi.slice(0, 10)).sort();
  const months = [...monthCounts.keys()].sort();
  const partialMonths = months.filter((month) => {
    const year = Number(month.slice(0, 4));
    const monthNumber = Number(month.slice(5, 7));
    const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const days = new Set(
      rows
        .filter((row) => row.timestamp_transaksi.startsWith(month))
        .map((row) => row.timestamp_transaksi.slice(0, 10)),
    );
    return days.size < daysInMonth;
  });

  if (process.argv.includes("--check")) {
    console.log(`[data:validate] source checksum verified: ${sha256}`);
    console.log(
      `[data:validate] OK — ${rows.length} rows, ${headers.length} source columns, ${provinces.size} provinces, ${months.length} months`,
    );
    console.log(
      `[data:validate] netto formula mismatches: ${nettoMismatch} | ratio mismatches: ${ratioMismatch} | capped ratios: ${cappedRatio} | unique reviews: ${reviewTexts.size}`,
    );
    return;
  }

  // Project only the permitted columns, preserving the source row order.
  const payload = rows.map((row) => {
    /** @type {Record<string, string>} */
    const projected = {};
    for (const key of PUBLIC_COLUMNS) projected[key] = row[key];
    return projected;
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const csv = Papa.unparse(
    { fields: PUBLIC_COLUMNS, data: payload.map((row) => PUBLIC_COLUMNS.map((key) => row[key])) },
    { newline: "\n", quotes: false, escapeFormulae: true },
  );
  fs.writeFileSync(OUTPUT_CSV, csv, "utf8");

  const meta = {
    version: 1,
    source: "indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv",
    sourceSha256: sha256,
    preparedAt: null,
    rowCount: rows.length,
    columnCount: PUBLIC_COLUMNS.length,
    columns: PUBLIC_COLUMNS,
    dateMin: dates[0],
    dateMax: dates[dates.length - 1],
    monthCount: months.length,
    months,
    partialMonths,
    monthRows: Object.fromEntries(months.map((month) => [month, monthCounts.get(month) ?? 0])),
    totals,
    quality: {
      nullValues: 0,
      duplicateIds: 0,
      nettoFormulaMismatches: nettoMismatch,
      discountRatioMismatches: ratioMismatch,
      nettoAboveGrossRows: nettoAboveGross,
      discountRatioAboveOneRows: ratioAboveOne,
      cappedDiscountRatioRows: cappedRatio,
      zeroDiscountRows: zeroDiscount,
      uniqueReviewTexts: reviewTexts.size,
      duplicateReviewTextRows: rows.length - reviewTexts.size,
    },
    cardinality: {
      provinces: provinces.size,
      categories: categories.size,
      platforms: platforms.size,
      paymentMethods: payments.size,
      couriers: couriers.size,
      deliveryStatuses: delays.size,
      churnCategories: churns.size,
    },
  };
  fs.writeFileSync(OUTPUT_META, `${JSON.stringify(meta, null, 2)}\n`, "utf8");

  const bytes = fs.statSync(OUTPUT_CSV).size;
  console.log("[data:prepare] source checksum verified:", sha256);
  console.log(`[data:prepare] rows: ${rows.length} | columns: ${PUBLIC_COLUMNS.length}`);
  console.log(`[data:prepare] payload: ${(bytes / 1024 / 1024).toFixed(2)} MB -> ${path.relative(ROOT, OUTPUT_CSV)}`);
  console.log(`[data:prepare] meta -> ${path.relative(ROOT, OUTPUT_META)}`);
  console.log(
    `[data:prepare] totals: gross ${totals.gross.toLocaleString("id-ID")} | netto ${totals.netto.toLocaleString("id-ID")}`,
  );
}

main();
