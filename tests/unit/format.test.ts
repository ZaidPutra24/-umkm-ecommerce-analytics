import { describe, expect, it } from "vitest";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatDecimal,
  formatMonthKey,
  formatNumber,
  formatPercent,
  formatRating,
  formatTimestamp,
} from "@/lib/format";

describe("number formatters", () => {
  it("uses Indonesian thousands separators and tabular-friendly output", () => {
    expect(formatNumber(10000)).toBe("10.000");
    expect(formatNumber(9999.6)).toBe("10.000");
    expect(formatDecimal(4.1428)).toBe("4,1");
    expect(formatDecimal(4.1428, 2)).toBe("4,14");
    expect(formatDecimal(0.68983, 3)).toBe("0,690");
  });

  it("renders Rupiah with the Rp prefix and no space", () => {
    expect(formatCurrency(3261010)).toBe("Rp3.261.010");
    expect(formatCurrency(0)).toBe("Rp0");
    expect(formatCompactCurrency(3261010000)).toBe("Rp3,26 miliar");
    expect(formatCompactCurrency(326101)).toBe("Rp326,10 rb");
    expect(formatCompactCurrency(999)).toBe("Rp999");
  });

  it("renders percentages from fractions", () => {
    expect(formatPercent(0.4124)).toBe("41,24%");
    expect(formatPercent(0.4124, 1)).toBe("41,2%");
    expect(formatPercent(0)).toBe("0%");
    expect(formatPercent(1)).toBe("100%");
  });

  it("renders rating as x,xx / 5", () => {
    expect(formatRating(4.1428)).toBe("4,14 / 5");
  });

  it("returns an em dash for null, undefined, and NaN", () => {
    expect(formatNumber(null)).toBe("—");
    expect(formatDecimal(undefined)).toBe("—");
    expect(formatCurrency(Number.NaN)).toBe("—");
    expect(formatPercent(null)).toBe("—");
    expect(formatCompactCurrency(undefined)).toBe("—");
    expect(formatRating(Number.POSITIVE_INFINITY)).toBe("—");
  });
});

describe("date formatters", () => {
  it("keeps date-only strings in UTC without shifting", () => {
    expect(formatDate("2026-10-22")).toBe("22 Okt 2026");
    expect(formatDate("2024-02-01")).toBe("1 Feb 2024");
    expect(formatDate("")).toBe("—");
  });

  it("formats timestamps and month keys", () => {
    expect(formatTimestamp("2024-10-06 08:31:50")).toBe("6 Okt 2024, 08:31");
    expect(formatTimestamp("bukan timestamp")).toBe("bukan timestamp");
    expect(formatMonthKey("2026-10")).toBe("Okt 2026");
    expect(formatMonthKey("2026-10", true)).toBe("Okt '26");
  });
});
