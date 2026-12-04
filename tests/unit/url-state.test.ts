import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS } from "@/lib/filters/apply";
import {
  buildDatePresets,
  clampDateRange,
  monthOptionsForYear,
  parseFilters,
  serializeFilters,
} from "@/lib/filters/url-state";
import type { Meta } from "@/types";

/** Real metadata emitted by the ETL, not a hand-written fixture. */
const META = JSON.parse(
  readFileSync(path.resolve(process.cwd(), "public/data/meta.json"), "utf8"),
) as Meta;

describe("serializeFilters / parseFilters", () => {
  it("returns an empty string for the default state", () => {
    expect(serializeFilters(DEFAULT_FILTERS)).toBe("");
  });

  it("round-trips dates and multi-value dimensions through the URL", () => {
    const filters = {
      ...DEFAULT_FILTERS,
      from: "2024-02-01",
      to: "2025-12-31",
      year: "2025",
      month: "03",
      buyerProvinces: ["DKI Jakarta", "Jawa Barat"],
      categories: ["Kriya & Kerajinan Tangan"],
      repeatOrders: ["Ya"],
    };
    const query = serializeFilters(filters);
    expect(query.startsWith("?")).toBe(true);
    expect(parseFilters(query)).toEqual(filters);
  });

  it("drops malformed dates and keeps valid list values", () => {
    const parsed = parseFilters("?from=2024-13-40&to=2025-01-01&buyer=DKI%20Jakarta&category=A,B");
    expect(parsed.from).toBe("");
    expect(parsed.to).toBe("2025-01-01");
    expect(parsed.buyerProvinces).toEqual(["DKI Jakarta"]);
    expect(parsed.categories).toEqual(["A", "B"]);
  });
});

describe("clampDateRange", () => {
  it("clamps to the dataset coverage and swaps reversed ranges", () => {
    expect(clampDateRange("2026-12-31", "2020-01-01", META)).toEqual({
      from: META.dateMin,
      to: META.dateMax,
    });
    expect(clampDateRange("2025-06-01", "2025-01-01", META)).toEqual({
      from: "2025-01-01",
      to: "2025-06-01",
    });
    expect(clampDateRange("", "", META)).toEqual({
      from: META.dateMin,
      to: META.dateMax,
    });
    expect(clampDateRange("2025-01-01", "2025-06-01", null)).toEqual({
      from: "2025-01-01",
      to: "2025-06-01",
    });
  });
});

describe("monthOptionsForYear", () => {
  it("returns unique month options when no year is selected", () => {
    const months = monthOptionsForYear(META.months, "");
    expect(months).toEqual([
      "01",
      "02",
      "03",
      "04",
      "05",
      "06",
      "07",
      "08",
      "09",
      "10",
      "11",
      "12",
    ]);
    expect(new Set(months).size).toBe(months.length);
  });

  it("starts 2024 at February and ends 2026 at October", () => {
    expect(monthOptionsForYear(META.months, "2024")[0]).toBe("02");
    expect(monthOptionsForYear(META.months, "2024")).toHaveLength(11);
    const months2026 = monthOptionsForYear(META.months, "2026");
    expect(months2026).toHaveLength(10);
    expect(months2026.at(-1)).toBe("10");
  });
});

describe("buildDatePresets", () => {
  it("anchors relative presets to dateMax, not today", () => {
    const presets = buildDatePresets(META);
    const find = (id: string) => presets.find((preset) => preset.id === id);
    expect(find("all")?.from).toBe(META.dateMin);
    expect(find("all")?.to).toBe(META.dateMax);
    expect(find("last30")?.from).toBe("2026-09-23");
    expect(find("last30")?.to).toBe(META.dateMax);
    expect(find("last90")?.from).toBe("2026-07-25");
    expect(find("last12m")?.from).toBe("2025-10-23");
    expect(find("2026")?.from).toBe("2026-01-01");
    expect(find("2026")?.to).toBe(META.dateMax);
    expect(buildDatePresets(null)).toEqual([]);
  });
});
