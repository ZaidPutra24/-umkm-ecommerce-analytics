"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  formatCurrency,
  formatDecimal,
  formatNumber,
  formatPercent,
  formatTimestamp,
} from "@/lib/format";
import type { Transaction } from "@/types";

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/70 py-1.5 last:border-b-0">
      <dt className="shrink-0 text-[11px] text-slate-500">{label}</dt>
      <dd className="tnum text-right text-[11px] font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h3>
      <dl className="rounded-md border border-border bg-slate-50/50 px-3 py-1">{children}</dl>
    </section>
  );
}

export function TransactionDrawer({
  transaction,
  onOpenChange,
}: {
  transaction: Transaction | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={transaction !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {transaction ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[13px]">{transaction.id}</span>
                <Badge variant={transaction.repeatOrder === "Ya" ? "success" : "muted"}>
                  {transaction.repeatOrder === "Ya" ? "Repeat order" : "Bukan repeat"}
                </Badge>
                <Badge
                  variant={
                    transaction.churnRisk === "Kritis"
                      ? "danger"
                      : transaction.churnRisk === "Tinggi"
                        ? "warning"
                        : "outline"
                  }
                >
                  Churn {transaction.churnRisk}
                </Badge>
              </DialogTitle>
              <DialogDescription>
                {formatTimestamp(transaction.timestamp)} · {transaction.category}
              </DialogDescription>
            </DialogHeader>

            <div className="max-h-[66vh] space-y-4 overflow-y-auto scrollbar-thin pr-1">
              <Section title="Produk dan kanal">
                <Field label="transaksi_id" value={<span className="font-mono">{transaction.id}</span>} />
                <Field label="timestamp_transaksi" value={formatTimestamp(transaction.timestamp)} />
                <Field label="kategori_produk" value={transaction.category} />
                <Field label="platform_ecommerce" value={transaction.platform} />
                <Field label="metode_pembayaran" value={transaction.payment} />
              </Section>

              <Section title="Pembeli">
                <Field label="usia_pembeli" value={`${formatNumber(transaction.age)} tahun`} />
                <Field label="kelompok usia turunan" value={transaction.ageGroup} />
                <Field label="gender_pembeli" value={transaction.gender} />
                <Field label="provinsi_pembeli" value={transaction.buyerProvince} />
              </Section>

              <Section title="Penjual dan pengiriman">
                <Field label="provinsi_penjual" value={transaction.sellerProvince} />
                <Field label="wilayah_pengiriman" value={transaction.region} />
                <Field label="layanan_ekspedisi" value={transaction.courier} />
                <Field
                  label="durasi_pengiriman_hari"
                  value={`${formatDecimal(transaction.durationDays, 1)} hari`}
                />
                <Field label="status_keterlambatan_pengiriman" value={transaction.deliveryStatus} />
              </Section>

              <Section title="Nilai transaksi">
                <Field
                  label="nilai_transaksi_bruto_idr"
                  value={formatCurrency(transaction.gross)}
                />
                <Field
                  label="diskon_voucher_platform_idr"
                  value={formatCurrency(transaction.voucher)}
                />
                <Field
                  label="ongkos_kirim_riil_idr"
                  value={formatCurrency(transaction.shipping)}
                />
                <Field
                  label="subsidi_gratis_ongkir_idr"
                  value={formatCurrency(transaction.shippingSubsidy)}
                />
                <Field
                  label="ongkir_ditanggung_pembeli_idr (turunan)"
                  value={formatCurrency(transaction.shippingPaid)}
                />
                <Field
                  label="nilai_transaksi_netto_idr"
                  value={
                    <span className="text-primary">{formatCurrency(transaction.netto)}</span>
                  }
                />
                <Field
                  label="rasio_efektivitas_diskon"
                  value={formatPercent(transaction.discountRatio, 2)}
                />
                <Field
                  label="indeks_sensitivitas_ongkir"
                  value={formatDecimal(transaction.shippingSensitivity, 3)}
                />
              </Section>

              <Section title="Retensi dan kepuasan">
                <Field label="rating_produk" value={`${formatNumber(transaction.rating)} / 5`} />
                <Field label="status_repeat_order" value={transaction.repeatOrder} />
                <Field
                  label="skor_loyalitas_pelanggan"
                  value={formatDecimal(transaction.loyaltyScore, 3)}
                />
                <Field label="kategori_risiko_churn" value={transaction.churnRisk} />
              </Section>

              <p className="rounded-md border border-border bg-slate-50 px-3 py-2 text-[10px] leading-4 text-slate-500">
                Nilai neto = bruto − voucher + ongkir riil − subsidi ongkir. Neto termasuk ongkir
                bersih dan bukan laba. Churn, loyalitas, dan sensitivitas memakai field dataset apa
                adanya.
              </p>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
