import { describe, expect, it } from "vitest";
import {
  boxplotBy,
  boxplotStats,
  discountRatioStats,
  groupStats,
  loyaltyHistogram,
  monthlyAggregate,
  ratingDistribution,
  summarize,
  valueBandStats,
} from "@/lib/data/aggregate";
import { ageGroupOf } from "@/lib/constants";
import { REAL_ROWS } from "../fixtures/rows";

describe("ageGroupOf", () => {
  it("maps the exact dataset age boundaries", () => {
    expect(ageGroupOf(17)).toBe("Gen Z");
    expect(ageGroupOf(27)).toBe("Gen Z");
    expect(ageGroupOf(28)).toBe("Milenial");
    expect(ageGroupOf(43)).toBe("Milenial");
    expect(ageGroupOf(44)).toBe("Gen X");
    expect(ageGroupOf(60)).toBe("Gen X");
  });
});

describe("summarize on real rows", () => {
  const summary = summarize(REAL_ROWS);

  it("counts rows and sums money fields", () => {
    expect(summary.count).toBe(3);
    expect(summary.gross).toBe(325000);
    expect(summary.netto).toBe(354000);
    expect(summary.voucher).toBe(11000);
    expect(summary.subsidy).toBe(42000);
    expect(summary.shipping).toBe(82000);
    expect(summary.shippingPaid).toBe(40000);
  });

  it("computes aggregate discount burden, not an average of row ratios", () => {
    expect(summary.discountBurden).toBeCloseTo(53000 / 325000, 10);
    expect(summary.subsidyCoverage).toBeCloseTo(42000 / 82000, 10);
    expect(summary.aovNetto).toBeCloseTo(118000, 6);
    expect(summary.avgShipping).toBeCloseTo(82000 / 3, 6);
  });

  it("computes transaction-level rates and averages", () => {
    expect(summary.repeatRate).toBeCloseTo(2 / 3, 10);
    expect(summary.onTimeRate).toBeCloseTo(2 / 3, 10);
    expect(summary.lateRate).toBeCloseTo(1 / 3, 10);
    expect(summary.criticalLateRate).toBe(0);
    expect(summary.avgRating).toBeCloseTo(13 / 3, 10);
    expect(summary.lowRatingRate).toBe(0);
    expect(summary.avgLoyalty).toBeCloseTo(0.77, 10);
    expect(summary.highChurnShare).toBeCloseTo(1 / 3, 10);
    expect(summary.avgSensitivity).toBeCloseTo(2.35 / 3, 10);
    expect(summary.femaleShare).toBe(1);
    expect(summary.avgAge).toBe(42);
    expect(summary.avgDuration).toBe(4);
  });
});

describe("netto identity on every fixture row", () => {
  it("equals bruto − voucher + ongkir riil − subsidi", () => {
    for (const row of REAL_ROWS) {
      const expected = row.gross - row.voucher + row.shipping - row.shippingSubsidy;
      expect(row.netto).toBe(expected);
      expect(row.shippingPaid).toBe(row.shipping - row.shippingSubsidy);
    }
  });
});

describe("groupStats", () => {
  it("groups by repeat order and preserves sums and rates", () => {
    const stats = groupStats(REAL_ROWS, (row) => row.repeatOrder);
    const yes = stats.find((row) => row.key === "Ya");
    const no = stats.find((row) => row.key === "Tidak");
    expect(yes?.count).toBe(2);
    expect(yes?.netto).toBe(296000);
    expect(yes?.repeatRate).toBe(1);
    expect(no?.count).toBe(1);
    expect(no?.repeatRate).toBe(0);
    expect(no?.lateRate).toBe(1);
    expect(stats[0]?.key).toBe("Ya");
  });
});

describe("distribution helpers", () => {
  it("bins netto into value bands", () => {
    const bands = valueBandStats(REAL_ROWS);
    expect(bands.find((band) => band.key === "under100")?.count).toBe(1);
    expect(bands.find((band) => band.key === "100to249")?.count).toBe(2);
    expect(bands.find((band) => band.key === "1mplus")?.count).toBe(0);
  });

  it("bins the capped discount ratio field as-is", () => {
    const bins = discountRatioStats(REAL_ROWS);
    expect(bins.find((bin) => bin.key === "5-10")?.count).toBe(1);
    expect(bins.find((bin) => bin.key === "10-20")?.count).toBe(1);
    expect(bins.find((bin) => bin.key === "30-50")?.count).toBe(1);
  });

  it("builds the loyalty histogram with repeat split", () => {
    const bins = loyaltyHistogram(REAL_ROWS);
    const mid = bins.find((bin) => bin.label === "0.3–0.4");
    const high = bins.find((bin) => bin.label === "0.9–1.0");
    expect(mid?.notRepeat).toBe(1);
    expect(mid?.repeat).toBe(0);
    expect(high?.repeat).toBe(2);
    expect(high?.total).toBe(2);
  });

  it("counts ratings 1–5 in order", () => {
    expect(ratingDistribution(REAL_ROWS).map((point) => point.value)).toEqual([0, 0, 1, 0, 2]);
  });

  it("aggregates monthly counts from the timestamp month", () => {
    expect(monthlyAggregate(REAL_ROWS)).toEqual([
      { name: "2024-04", value: 1 },
      { name: "2024-10", value: 1 },
      { name: "2025-04", value: 1 },
    ]);
  });
});

describe("boxplot quartiles", () => {
  it("computes min, Q1, median, Q3, max without hardcoding", () => {
    expect(boxplotStats([1, 2, 3, 4, 5])).toEqual([1, 2, 3, 4, 5]);
    expect(boxplotStats([])).toEqual([0, 0, 0, 0, 0]);
  });

  it("groups loyalty by churn order", () => {
    const box = boxplotBy(
      REAL_ROWS,
      (row) => row.churnRisk,
      ["Rendah", "Sedang", "Tinggi", "Kritis"],
      (row) => row.loyaltyScore,
    );
    expect(box.categories).toEqual(["Rendah", "Tinggi"]);
    expect(box.data[0]).toEqual([0.98, 0.98, 0.98, 0.98, 0.98]);
    expect(box.data[1]).toEqual([0.35, 0.35, 0.35, 0.35, 0.35]);
  });
});
