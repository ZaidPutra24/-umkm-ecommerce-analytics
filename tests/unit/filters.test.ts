import { describe, expect, it } from "vitest";
import { applyFilters, DEFAULT_FILTERS } from "@/lib/filters/apply";
import { filterRows } from "@/lib/filters/url-state";
import type { FilterState } from "@/types";
import { REAL_ROWS } from "../fixtures/rows";

function withFilters(overrides: Partial<FilterState>): FilterState {
  return { ...DEFAULT_FILTERS, ...overrides };
}

describe("applyFilters", () => {
  it("returns every row when no filter is active", () => {
    expect(applyFilters(REAL_ROWS, DEFAULT_FILTERS)).toHaveLength(3);
  });

  it("uses OR inside a single dimension", () => {
    const rows = applyFilters(
      REAL_ROWS,
      withFilters({ categories: ["Kriya & Kerajinan Tangan", "Aksesoris & Souvenir Daerah"] }),
    );
    expect(rows.map((row) => row.id)).toEqual([
      "TRX_UMKM_2026_00001",
      "TRX_UMKM_2026_00003",
    ]);
  });

  it("uses AND across dimensions", () => {
    const rows = applyFilters(
      REAL_ROWS,
      withFilters({ categories: ["Kriya & Kerajinan Tangan"], genders: ["Laki-laki"] }),
    );
    expect(rows).toHaveLength(0);
  });

  it("treats date bounds as inclusive", () => {
    const rows = applyFilters(
      REAL_ROWS,
      withFilters({ from: "2024-04-28", to: "2024-10-06" }),
    );
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.date)).toEqual(["2024-10-06", "2024-04-28"]);

    const exact = applyFilters(
      REAL_ROWS,
      withFilters({ from: "2024-10-06", to: "2024-10-06" }),
    );
    expect(exact).toHaveLength(1);
    expect(exact[0]?.id).toBe("TRX_UMKM_2026_00001");
  });

  it("filters age group, buyer province, and seller province", () => {
    expect(
      applyFilters(REAL_ROWS, withFilters({ ageGroups: ["Gen X"] })).map((row) => row.id),
    ).toEqual(["TRX_UMKM_2026_00001"]);
    expect(
      applyFilters(REAL_ROWS, withFilters({ buyerProvinces: ["DKI Jakarta"] })).map(
        (row) => row.id,
      ),
    ).toEqual(["TRX_UMKM_2026_00001"]);
    expect(
      applyFilters(REAL_ROWS, withFilters({ sellerProvinces: ["Maluku"] })).map((row) => row.id),
    ).toEqual(["TRX_UMKM_2026_00003"]);
  });

  it("filters repeat order, delivery status, and churn category fields", () => {
    expect(
      applyFilters(REAL_ROWS, withFilters({ repeatOrders: ["Ya"] })).map((row) => row.id),
    ).toEqual(["TRX_UMKM_2026_00001", "TRX_UMKM_2026_00003"]);
    expect(
      applyFilters(REAL_ROWS, withFilters({ deliveryStatuses: ["Terlambat 1-2 Hari"] })).map(
        (row) => row.id,
      ),
    ).toEqual(["TRX_UMKM_2026_00002"]);
    expect(
      applyFilters(REAL_ROWS, withFilters({ churnRisks: ["Tinggi"] })).map((row) => row.id),
    ).toEqual(["TRX_UMKM_2026_00002"]);
  });

  it("combines multiple dimensions with AND semantics", () => {
    const rows = applyFilters(
      REAL_ROWS,
      withFilters({
        repeatOrders: ["Ya"],
        deliveryStatuses: ["Tepat Waktu"],
        buyerProvinces: ["DI Yogyakarta"],
      }),
    );
    expect(rows.map((row) => row.id)).toEqual(["TRX_UMKM_2026_00003"]);
  });

  it("exposes the same result through filterRows", () => {
    const filters = withFilters({ platforms: ["Blibli"] });
    expect(filterRows(REAL_ROWS, filters)).toEqual(applyFilters(REAL_ROWS, filters));
  });
});
