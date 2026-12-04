import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * Data contract for the generated payload.
 *
 * Reference values come from PRD §14.5 / §16 and are reconciled against the
 * immutable 10.000-row source CSV by `npm run data:validate`.
 */
const meta = JSON.parse(readFileSync("public/data/meta.json", "utf8")) as {
  rowCount: number;
  columnCount: number;
  columns: string[];
  sourceSha256: string;
  dateMin: string;
  dateMax: string;
  monthCount: number;
  partialMonths: string[];
  totals: { gross: number; netto: number };
  quality: Record<string, number>;
  cardinality: Record<string, number>;
};

const EXCLUDED = [
  "teks_ulasan_konsumen",
  "panjang_karakter_ulasan",
  "jumlah_kata_ulasan",
  "penalaran_konsumen_cot",
  "posterior_confidence",
];

describe("generated payload contract", () => {
  it("pins the source checksum", () => {
    expect(meta.sourceSha256).toBe(
      "8916CF2CF6966FD00B2A6C4BEC9745FBEDC7EDA9A430D2DC61031F822D9A04D3",
    );
  });

  it("ships exactly 10.000 rows and the 24 allowed columns", () => {
    expect(meta.rowCount).toBe(10000);
    expect(meta.columnCount).toBe(24);
    expect(meta.columns).toHaveLength(24);
    for (const excluded of EXCLUDED) {
      expect(meta.columns).not.toContain(excluded);
    }
  });

  it("keeps the documented coverage and partial month", () => {
    expect(meta.dateMin).toBe("2024-02-01");
    expect(meta.dateMax).toBe("2026-10-22");
    expect(meta.monthCount).toBe(33);
    expect(meta.partialMonths).toEqual(["2026-10"]);
  });

  it("reports zero formula violations", () => {
    expect(meta.quality.nullValues).toBe(0);
    expect(meta.quality.duplicateIds).toBe(0);
    expect(meta.quality.nettoFormulaMismatches).toBe(0);
    expect(meta.quality.discountRatioMismatches).toBe(0);
    expect(meta.quality.nettoAboveGrossRows).toBe(5151);
    expect(meta.quality.discountRatioAboveOneRows).toBe(88);
    expect(meta.quality.cappedDiscountRatioRows).toBe(27);
    expect(meta.quality.zeroDiscountRows).toBe(1003);
    expect(meta.quality.uniqueReviewTexts).toBe(1972);
    expect(meta.quality.duplicateReviewTextRows).toBe(8028);
  });

  it("keeps totals reconcilable to the source", () => {
    expect(meta.totals.gross).toBe(3196933000);
    expect(meta.totals.netto).toBe(3261010000);
  });

  it("keeps the documented cardinalities", () => {
    expect(meta.cardinality).toEqual({
      provinces: 38,
      categories: 7,
      platforms: 5,
      paymentMethods: 5,
      couriers: 7,
      deliveryStatuses: 3,
      churnCategories: 4,
    });
  });

  it("never writes excluded fields to the public CSV header", () => {
    const header = readFileSync("public/data/umkm-transactions.csv", "utf8").split("\n")[0];
    expect(header?.split(",")).toHaveLength(24);
    for (const excluded of EXCLUDED) {
      expect(header).not.toContain(excluded);
    }
  });
});
