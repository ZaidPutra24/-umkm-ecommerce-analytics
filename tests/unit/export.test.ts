import { describe, expect, it } from "vitest";
import { buildCsv, EXPLORER_COLUMNS } from "@/lib/export";
import { REAL_ROWS } from "../fixtures/rows";

describe("explorer CSV export", () => {
  it("exports exactly the 13 explorer columns with a UTF-8 BOM", () => {
    const csv = buildCsv(EXPLORER_COLUMNS, REAL_ROWS);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(EXPLORER_COLUMNS).toHaveLength(13);
    const lines = csv.replace("\uFEFF", "").split("\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]?.split(",")).toHaveLength(13);
    expect(lines[0]).toContain("transaksi_id");
    expect(lines[0]).toContain("nilai_transaksi_netto_idr");
    expect(lines[0]).toContain("kategori_risiko_churn");
  });

  it("never exports review text, review length, CoT, or confidence", () => {
    const csv = buildCsv(EXPLORER_COLUMNS, REAL_ROWS);
    expect(csv).not.toContain("teks_ulasan_konsumen");
    expect(csv).not.toContain("panjang_karakter_ulasan");
    expect(csv).not.toContain("jumlah_kata_ulasan");
    expect(csv).not.toContain("penalaran_konsumen_cot");
    expect(csv).not.toContain("posterior_confidence");
  });

  it("preserves Rupiah values as integers, not formatted strings", () => {
    const csv = buildCsv(EXPLORER_COLUMNS, REAL_ROWS.slice(0, 1));
    expect(csv).toContain(",112000,106000,");
  });

  it("quotes fields containing commas and escapes formula prefixes", () => {
    const csv = buildCsv(
      [
        { key: "catatan", label: "catatan", value: () => "kiri,kanan" },
        { key: "rumus", label: "rumus", value: () => "=1+1" },
      ],
      REAL_ROWS.slice(0, 1),
    );
    expect(csv).toContain('"kiri,kanan"');
    expect(csv).toContain('"\'=1+1"');
  });
});
