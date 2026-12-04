"use client";

import { AlertTriangle, CheckCircle2, Database, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useData } from "@/lib/data/data-provider";
import { formatCurrency, formatNumber } from "@/lib/format";

const GLOSSARY: { term: string; formula: string; note?: string }[] = [
  {
    term: "Nilai transaksi netto",
    formula: "bruto − voucher + ongkir riil − subsidi ongkir",
    note: "Termasuk ongkir bersih yang dibayar pembeli. Bukan laba, margin, atau pendapatan produk.",
  },
  {
    term: "Beban diskon agregat",
    formula: "(Σ voucher + Σ subsidi) ÷ Σ bruto",
    note: "Dihitung terhadap total bruto, bukan rata-rata rasio per baris.",
  },
  {
    term: "Repeat order rate",
    formula: "jumlah transaksi status_repeat_order = 'Ya' ÷ jumlah transaksi",
    note: "Berlaku pada level transaksi; dataset tidak memiliki customer ID.",
  },
  {
    term: "Late delivery rate",
    formula: "jumlah transaksi selain 'Tepat Waktu' ÷ jumlah transaksi",
    note: "Mencakup 'Terlambat 1-2 Hari' dan 'Terlambat Kritis >3 Hari'.",
  },
  {
    term: "High/critical churn share",
    formula: "jumlah kategori_risiko_churn Tinggi + Kritis ÷ jumlah transaksi",
    note: "Kategori churn adalah field dataset, bukan hasil prediksi.",
  },
  {
    term: "Ongkir ditanggung pembeli",
    formula: "ongkos_kirim_riil_idr − subsidi_gratis_ongkir_idr",
    note: "Field turunan untuk tampilan; nilai sumber tidak diubah.",
  },
  {
    term: "Rasio efektivitas diskon",
    formula: "min((voucher + subsidi) ÷ bruto, 1,5)",
    note: "Sudah di-cap 1,5 pada dataset. Proxy beban, bukan bukti kausalitas.",
  },
];

export function DataNotesSheet({ trigger }: { trigger: ReactNode }) {
  const { meta } = useData();

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-accent" />
            Catatan data &amp; definisi metrik
          </DialogTitle>
          <DialogDescription>
            Ringkasan provenance, cakupan, kualitas data, dan batasan interpretasi dashboard.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[68vh] space-y-5 overflow-y-auto scrollbar-thin pr-1">
          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Sumber data
            </h3>
            <div className="rounded-md border border-border bg-slate-50/60 p-3 text-xs leading-5 text-slate-600">
              <p className="font-medium text-slate-800">
                indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv
              </p>
              <p className="mt-1">
                {meta
                  ? `${formatNumber(meta.rowCount)} baris · ${meta.columnCount} kolom publik · ${
                      meta.monthCount
                    } bulan`
                  : "Metadata belum termuat."}
              </p>
              {meta ? (
                <p className="mt-1">
                  Cakupan: {meta.dateMin} sampai {meta.dateMax}. Snapshot historis, bukan data
                  real-time.
                </p>
              ) : null}
              {meta ? (
                <p className="mt-2 break-all rounded bg-white px-2 py-1 font-mono text-[10px] text-slate-500">
                  SHA-256 {meta.sourceSha256}
                </p>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> 0 nilai null
              </Badge>
              <Badge variant="success">0 transaksi_id duplikat</Badge>
              <Badge variant="outline">24 atribut ditampilkan</Badge>
              <Badge variant="muted">5 atribut dikecualikan</Badge>
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Anomali yang dipertahankan
            </h3>
            <ul className="space-y-1.5 text-xs leading-5 text-slate-600">
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <span>
                  {meta ? formatNumber(meta.quality.discountRatioAboveOneRows) : "88"} transaksi
                  memiliki rasio diskon di atas 100%;{" "}
                  {meta ? formatNumber(meta.quality.cappedDiscountRatioRows) : "27"} di antaranya
                  di-cap pada 1,5.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <span>
                  {meta ? formatNumber(meta.quality.nettoAboveGrossRows) : "5.151"} transaksi
                  memiliki netto lebih besar dari bruto karena ongkir bersih.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <span>
                  {meta ? formatNumber(meta.quality.zeroDiscountRows) : "1.003"} transaksi tidak
                  memakai voucher maupun subsidi ongkir.
                </span>
              </li>
              <li className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <span>
                  Oktober 2026 adalah bulan parsial (207 transaksi, maksimum 22 Oktober 2026).
                  Angka bulan ini tidak sebanding dengan bulan penuh.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Definisi metrik
            </h3>
            <div className="divide-y divide-border rounded-md border border-border">
              {GLOSSARY.map((item) => (
                <div key={item.term} className="p-3">
                  <p className="text-xs font-semibold text-slate-800">{item.term}</p>
                  <p className="mt-0.5 font-mono text-[10px] leading-4 text-slate-500">
                    {item.formula}
                  </p>
                  {item.note ? (
                    <p className="mt-1 text-[11px] leading-4 text-slate-500">{item.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Batasan
            </h3>
            <ul className="list-disc space-y-1 pl-4 text-xs leading-5 text-slate-600">
              <li>Tidak ada customer ID, seller ID, SKU, COGS, sesi, atau tanggal janji kirim.</li>
              <li>
                Rating berhubungan kuat dengan status keterlambatan; jangan menyimpulkan kualitas
                produk tanpa konteks pengiriman.
              </li>
              <li>
                Churn, loyalitas, dan sensitivitas ongkir memakai field dataset apa adanya, bukan
                model prediksi.
              </li>
              <li>Rute pengiriman bukan jarak; dataset tidak menyediakan koordinat transaksi.</li>
              <li>
                Nilai neto mencakup ongkir bersih; jangan menyebutnya laba atau profit.
              </li>
            </ul>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[11px] text-slate-500">
            <span>
              Total neto seluruh dataset:{" "}
              <strong className="text-slate-600">
                {meta ? formatCurrency(meta.totals.netto) : "—"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1">
              Peta: batas provinsi 38 provinsi <ExternalLink className="h-3 w-3" />
            </span>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
