# AGENTS.md — Aturan Kerja Proyek UMKM E-Commerce Consumer Analytics

**Dokumen ini adalah kontrak kerja untuk setiap agent/developer yang mengubah repositori ini.**

Baca `PRD.md` terlebih dahulu. PRD adalah sumber kebenaran untuk ruang lingkup, definisi metrik, halaman, visualisasi, filter, dan acceptance criteria. Jika implementasi membutuhkan perubahan definisi metrik, ruang lingkup, atau dataset, **perbarui PRD lebih dulu** dan minta persetujuan. Jangan mengubah produk secara diam-diam.

---

## 1. Konteks Proyek

- **Nama:** UMKM E-Commerce Consumer Analytics
- **Jenis:** Dashboard Business Intelligence statis, 7 halaman
- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Apache ECharts
- **Data:** satu snapshot CSV 10.000 transaksi, 29 kolom
- **Sumber data saat ini:** `public/Data/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv`
- **Target akhir:** `data/raw/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv` (isi tidak berubah)
- **Tidak ada backend/database/API pada v1.** Semua analitik di client dari payload statis hasil build-time ETL.
- **Bahasa UI:** Indonesia. **Bahasa kode/tipe:** Inggris. **Nama field dataset:** tetap snake_case Indonesia.

### 1.1 Kondisi awal workspace

Saat PRD dibuat, workspace hanya berisi dataset; belum ada `package.json`, `src/`, atau project Next.js. Implementasi dimulai dari scaffold baru. Jangan menganggap dependency sudah ada.

---

## 2. Aturan Non-Negotiable

### 2.1 Data

1. **Dilarang membuat data dummy, mock, faker, angka placeholder, atau data sintetis baru.**
2. Dilarang menambahkan baris/kolom fiktif ke payload.
3. Dilarang mengubah, memformat ulang, atau menormalkan nilai dataset di source CSV.
4. Dilarang menghapus baris yang dianggap anomali. Anomali yang diketahui (rasio diskon >100%, cap 1,5, ulasan duplikat) tetap dipertahankan dan dijelaskan.
5. Dilarang mengisi nilai yang hilang dengan 0, rata-rata, atau interpolasi. Dataset tidak memiliki null; jika nanti ada, tampilkan “—” dan laporkan.
6. Dilarang memakai `Math.random`, `faker`, atau generator data untuk chart, KPI, tabel, atau test fixture baru.
7. Test boleh memakai **potongan baris nyata** dari dataset sebagai fixture, dengan komentar provenance. Jangan membuat baris rekaan.
8. Semua angka yang tampil harus dapat direkonsiliasi ke `filteredRows` atau agregat resmi.
9. Data mentah tidak boleh dikirim ke browser. Hanya payload `public/data/*.json` hasil ETL.
10. Teks ulasan dirender sebagai teks biasa. Dilarang `dangerouslySetInnerHTML`.

### 2.2 Metrik

1. Gunakan definisi di PRD §9. Jangan mengarang metrik baru.
2. `kategori_risiko_churn`, `skor_loyalitas_pelanggan`, dan `indeks_sensitivitas_ongkir` adalah **field dataset**. Jangan menghitung ulang, mengubah skala, atau menurunkan churn dari loyalitas.
3. `nilai_transaksi_netto_idr` sudah termasuk ongkir bersih. Jangan menyebutnya laba, pendapatan produk, atau margin.
4. Beban diskon KPI = `(SUM(voucher) + SUM(subsidi)) / SUM(bruto)`. Jangan merata-ratakan rasio per baris.
5. `rasio_efektivitas_diskon` per baris sudah di-cap 1,5. Jangan menganggap 1,5 sebagai nilai mentah tanpa batas.
6. Rating, durasi, dan ongkir adalah simple average per transaksi, kecuali PRD menyatakan lain.
7. Rate memakai persentase; delta rate memakai **percentage point (pp)**, bukan persen relatif.
8. Jangan membuat conversion rate, profit, margin, ROAS, CAC, CLV, cohort retention, sentiment score, SLA compliance, atau jarak pengiriman. Dataset tidak mendukungnya.
9. Jangan menampilkan “prediksi churn”. Churn adalah kategori yang sudah ada.
10. Jangan menampilkan causal claim dari rasio diskon, rating, atau ulasan. Gunakan bahasa deskriptif.

### 2.3 Ruang lingkup

1. Jangan menambah halaman ke-8 tanpa memperbarui PRD.
2. Jangan menghilangkan halaman, KPI, chart, filter, atau acceptance criteria yang sudah ditetapkan.
3. Jangan mengganti ECharts dengan library chart lain.
4. Jangan menambahkan backend/API/database pada v1.
5. Jangan menambahkan peta choropleth, word cloud, atau analisis sentimen otomatis. Keputusan ini sudah final di PRD.
6. Jangan menampilkan `penalaran_konsumen_cot` di v1. Field tetap disimpan di source.
7. Jangan menambahkan login/RBAC aplikasi. Jika perlu proteksi, gunakan level hosting.

---

## 3. Struktur Repositori

Gunakan struktur ini; jangan membuat folder paralel yang menduplikasi tanggung jawab.

```text
data/
  raw/                         # CSV sumber; jangan diubah isinya
public/
  data/                        # payload hasil ETL; jangan diedit manual
    meta.json
    transactions.core.json
    reviews.json
scripts/
  build-data.ts                # ETL
  validate-data.ts             # validasi data & checksum
src/
  app/
    layout.tsx
    globals.css
    (dashboard)/
      layout.tsx
      page.tsx
      nilai-transaksi/page.tsx
      kategori/page.tsx
      platform/page.tsx
      logistik/page.tsx
      pelanggan/page.tsx
      ulasan/page.tsx
      loading.tsx
      error.tsx
  components/
    layout/                    # AppShell, Sidebar, Topbar
    dashboard/                 # KpiCard, ChartCard, PageHeader, DataNotes
    charts/                    # EChart wrapper, chart card parts
    filters/                   # FilterBar, FilterSheet, ActiveFilters
    tables/                    # DataTable, pagination, cells
    ui/                        # shadcn/ui primitives
  lib/
    data/                      # loader, schema, provider, selectors
    metrics/                   # fungsi metrik murni
    filters/                   # schema, URL state, applyFilters
    charts/                    # theme, option builders
    format/                    # currency, percent, number, date
    constants/                 # provinces, regions, topics, labels
    utils.ts
  types/                       # tipe domain
tests/
  unit/
  component/
  e2e/
  fixtures/
PRD.md
AGENTS.md
```

**Aturan path:**

- Import alias `@/*` → `src/*`.
- Jangan membuat `utils` raksasa; kelompokkan per domain.
- Jangan menaruh logika metrik di komponen halaman.
- Jangan menaruh warna chart di halaman; gunakan `src/lib/charts/theme.ts`.

---

## 4. Aturan Data Pipeline

### 4.1 Build-time ETL

- `scripts/build-data.ts` membaca CSV dari `data/raw/`, memvalidasi, dan menulis `public/data/*.json`.
- `scripts/validate-data.ts` harus bisa dijalankan independen dan exit non-zero jika gagal.
- Jangan membaca CSV langsung dari komponen React.
- Jangan melakukan parsing CSV 15 MB di browser.
- Jangan menulis payload jika validasi gagal.
- Output harus deterministik: urutan baris mengikuti CSV; jangan menyertakan timestamp build yang berubah-ubah tanpa alasan.
- `meta.json` memuat `sourceSha256`, `rowCount`, `dateMin`, `dateMax`, `months`, dan quality report.
- Pin checksum source. Jika CSV berubah, gagal sampai lock, test, dan PRD diperbarui.

### 4.2 Validasi wajib

- 29 kolom persis; tidak ada yang hilang/berlebih.
- 10.000 baris; `transaksi_id` unik; tidak ada null.
- Tipe integer/float/string sesuai.
- `rating_produk` 1–5; `usia_pembeli` 17–60.
- Semua nilai uang non-negatif.
- `subsidi_gratis_ongkir_idr ≤ ongkos_kirim_riil_idr`.
- `diskon_voucher_platform_idr ≤ nilai_transaksi_bruto_idr`.
- `nilai_transaksi_netto_idr = bruto − voucher + ongkir − subsidi` untuk semua baris.
- `rasio_efektivitas_diskon = min((voucher + subsidi)/bruto, 1.5)` dengan toleransi 0,00005.
- `panjang_karakter_ulasan` = panjang teks; `jumlah_kata_ulasan` = split kata.
- 38 provinsi di kedua kolom provinsi.
- 7 kategori, 5 platform, 4 wilayah, 5 pembayaran, 7 ekspedisi, 3 status keterlambatan, 4 churn.
- 1.972 teks ulasan unik; 8.028 baris duplikat teks.
- 2026-10 adalah bulan parsial (207 baris; maksimum 22 Okt 2026).

### 4.3 Field turunan

Field turunan hanya untuk tampilan/agregasi; jangan mengganti field asli.

- `date` (`YYYY-MM-DD`), `month` (`YYYY-MM`), `year`, `quarter`.
- `ageGroup`: 17–24, 25–34, 35–44, 45–54, 55–60.
- `valueBand`: <100rb, 100–249rb, 250–499rb, 500–999rb, ≥1jt.
- `isLate`, `isCriticalLate`, `onTime`.
- `paymentFamily`: E-Wallet, QRIS, Paylater, Virtual Account, COD.
- `buyerRegion`, `sellerRegion`: 7 grup provinsi sesuai PRD §12.5.
- `netShippingPaid = ongkir − subsidi`.
- `isPartialMonth` dihitung saat agregasi bulanan.

### 4.4 Tanggal

- Dataset tidak memiliki timezone. **Jangan** mengonversi ke WIB/WITA/WIT.
- Simpan tanggal sebagai string `YYYY-MM-DD`; filter memakai perbandingan string inklusif.
- `month` = 7 karakter pertama timestamp.
- Format tampilan dengan `Intl.DateTimeFormat('id-ID', { timeZone: 'UTC' })` pada date-only UTC, atau formatter manual, agar tidak bergeser.
- Jangan memakai `new Date('YYYY-MM-DD HH:mm:ss')` mentah tanpa pengujian timezone.
- Preset “30/90 hari/12 bulan” dihitung relatif ke `dateMax` dataset, bukan tanggal hari ini.

### 4.5 Payload

- `transactions.core.json`: tanpa `teks_ulasan_konsumen`, `panjang_karakter_ulasan`, `jumlah_kata_ulasan`, dan `penalaran_konsumen_cot`.
- `reviews.json`: `id`, `date`, `text`, `charLength`, `wordCount`; lazy load di `/ulasan`.
- `meta.json`: metadata + quality report.
- Bentuk array-of-arrays + `columns` untuk efisiensi. Loader mengubahnya menjadi objek typed sekali.
- Jangan mengirim CoT ke browser.
- Jangan menaruh CSV mentah di `public/`.

### 4.6 Cache data

- `DataProvider` fetch core sekali; simpan promise/module cache agar navigasi tidak refetch.
- Reviews hanya di-fetch saat halaman `/ulasan`.
- Jangan refetch setiap perubahan filter.
- Jangan menyimpan salinan data di localStorage.

---

## 5. Aturan Filter

1. Gunakan daftar filter PRD §8. Jangan menambah filter baru tanpa memperbarui PRD.
2. URL query string adalah sumber kebenaran. Jangan menyimpan filter di Zustand/Redux/localStorage.
3. Semantik: OR dalam satu dimensi, AND antar dimensi, kosong = semua.
4. Tanggal dan usia inklusif.
5. Semua chart/KPI/tabel di semua halaman memakai `filteredRows` yang sama.
6. Filter global dipertahankan saat navigasi; `q` hanya untuk `/ulasan` dan dibuang saat pindah halaman.
7. Perubahan filter memakai `router.replace` dengan `scroll: false`.
8. Sanitasi URL: nilai invalid dibuang; tanggal di-clamp; `from > to` ditukar; `ageMin > ageMax` ditukar.
9. Jangan menampilkan angka 0 palsu saat filter kosong. Tampilkan empty state.
10. Jangan mengubah opsi filter berdasarkan hasil filter (hindari opsi yang saling menghilang).
11. Filter klik dari chart harus menambahkan chip yang dapat dihapus.
12. Delta KPI hanya jika periode pembanding tersedia; jika tidak, “—”.

---

## 6. Standar Komponen

### 6.1 Umum

- Server component secara default; `"use client"` hanya untuk komponen yang membutuhkan state/effect/browser API.
- Halaman yang memakai `useSearchParams` harus dibungkus Suspense untuk kompatibilitas static export.
- Named export untuk komponen; default export hanya untuk `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`.
- Props `readonly`; gunakan tipe eksplisit, bukan `any`.
- Jangan memakai non-null assertion `!` kecuali sudah dibuktikan dan diberi komentar.
- Jangan menaruh `fetch` di banyak komponen; gunakan `DataProvider`.
- Jangan menaruh agregasi di JSX; gunakan selector murni + `useMemo`.
- Jangan menyalin definisi metrik ke komponen; impor dari `lib/metrics`.
- Jangan menyalin label/format; impor dari `lib/format` dan `lib/constants`.

### 6.2 Struktur komponen dashboard

- `AppShell`: sidebar + topbar + main + footer.
- `PageHeader`: judul, deskripsi, badge data, aksi.
- `KpiCard`: label, value, unit, subtext, definition popover, optional delta.
- `ChartCard`: title, description, actions (Tabel/PNG), chart area, empty state, table fallback.
- `DataTable`: columns, rows, sorting, pagination, empty state.
- `FilterBar` / `FilterSheet` / `ActiveFilters`: filter global.
- `DataNotesSheet`: metadata, checksum, cakupan, anomali, glossary.
- `TransactionDrawer`: detail transaksi; dipakai halaman 2 (core saja) dan 7 (core + ulasan). Jangan memuat `reviews.json` di halaman selain `/ulasan`.
- `DefinitionTooltip`: rumus + field sumber.

### 6.3 shadcn/ui

- Primitives di `src/components/ui/`; jangan mengubah perilaku dasar tanpa alasan.
- Gunakan `cn()` untuk class merge.
- Jangan membuat komponen UI baru jika primitive shadcn sudah cukup.
- Jangan menambahkan dependency UI besar (Material UI, Ant Design, Chakra) — stack sudah ditetapkan.
- Ikon dari `lucide-react`.

### 6.4 Tabel

- Sorting manual; jangan menambahkan TanStack Table kecuali benar-benar perlu.
- Angka rata kanan; teks rata kiri; tanggal format `id-ID`.
- Sticky header; container `overflow-x-auto` di mobile.
- Pagination 25/50/100 untuk ulasan; 10–20 untuk tabel agregat.
- Baris yang dapat diklik harus punya affordance dan dapat diakses keyboard.
- Jangan memotong teks tanpa tooltip/detail.

---

## 7. Standar Chart

1. Semua chart memakai `EChart` wrapper internal; dilarang memakai `echarts-for-react` atau chart library lain.
2. Registrasi modul ECharts secara tree-shaken di satu tempat; jangan import `echarts` penuh.
3. Opsi chart dibangun oleh fungsi murni di `lib/charts/options/`; jangan menulis opsi besar di JSX.
4. Semua chart harus memiliki:
   - judul dan definisi singkat;
   - `aria-label`;
   - tombol “Tabel” dengan data agregat yang sama (untuk scatter: tabel agregat per kategori/platform/ekspedisi, bukan 10.000 titik mentah);
   - tombol “PNG”;
   - empty state;
   - tooltip dengan nilai penuh.
5. Warna dari `lib/charts/theme.ts`; jangan hardcode hex di halaman.
6. Warna semantik: churn, keterlambatan, rating. Warna kategorikal untuk platform/kategori.
7. Jangan memakai pie/donut >7 slice; gunakan bar.
8. Jangan memakai 3D, gauge, word cloud, atau dual axis yang tidak dijelaskan.
9. Untuk scatter 10k: `large: true`, opacity, bubble size cap, tooltip terbatas.
10. Untuk heatmap: sediakan legend skala dan tooltip count/netto/pangsa.
11. Untuk boxplot: hitung Q1/median/Q3 dari data; jangan hardcode.
12. Animasi 300ms; matikan jika `prefers-reduced-motion`.
13. Resize dengan `ResizeObserver`; dispose instance saat unmount.
14. Jangan merender chart saat container belum punya ukuran.
15. Jangan memakai screenshot/placeholder chart.

---

## 8. Konsistensi UI

### 8.1 Token

- Background `#F8FAFC`; card `#FFFFFF`; foreground `#0F172A`; muted `#64748B`; border `#E2E8F0`.
- Primary `#0F766E`; accent `#D97706`; success `#15803D`; warning `#CA8A04`; destructive `#B91C1C`.
- Radius card 0.75rem; control 0.5rem.
- Font Geist Sans; angka memakai tabular nums.
- Jangan menambahkan gradient, shadow tebal, atau animasi dekoratif.

### 8.2 Format

- Semua format lewat helper:
  - `formatCurrency(amount)` → `Rp 3.261.010.000`;
  - `formatCompactCurrency(amount)` → `Rp 3,26 miliar`;
  - `formatPercent(value)` → `41,24%`;
  - `formatNumber(value)` → `10.000`;
  - `formatDecimal(value, digits)` → `4,14`;
  - `formatDate(dateString)` → `1 Feb 2024`.
- Jangan memakai `toLocaleString()` langsung di komponen tanpa helper.
- `null`/`NaN`/div-by-zero → `—`.

### 8.3 Copywriting

- Bahasa Indonesia; hindari jargon Inggris yang tidak perlu.
- Selalu bedakan “nilai bruto”, “nilai neto”, “beban diskon”, “repeat order”, “late delivery”.
- Gunakan disclaimer PRD §11.9.
- Jangan menulis “real-time”, “prediksi”, “sentimen positif/negatif”, “laba”, atau “profit” untuk data ini.
- Jangan menulis insight kausal (“diskon meningkatkan penjualan”) tanpa analisis yang mendukung.

### 8.4 Responsif

- Tidak ada horizontal scroll level halaman.
- Sidebar menjadi sheet di <768px.
- Filter menjadi sheet di <768px.
- KPI 1–2 kolom di mobile; chart 1 kolom.
- Tabel scroll di dalam container.
- Uji 1440, 1024, 768, 390.

### 8.5 Aksesibilitas

- WCAG 2.1 AA.
- Focus ring terlihat; semua kontrol keyboard-accessible.
- Chart punya tabel alternatif; warna bukan satu-satunya pembeda.
- Heading hierarkis; label form eksplisit.
- Hormati reduced motion.
- Jalankan axe pada setiap halaman.

---

## 9. TypeScript dan Gaya Kode

- `strict: true`; `noUncheckedIndexedAccess` jika memungkinkan.
- Dilarang `any`; gunakan `unknown` + narrowing atau tipe domain.
- Dilarang `@ts-ignore`; gunakan `@ts-expect-error` dengan alasan jika benar-benar perlu.
- Prefer `type`/`interface` eksplisit untuk payload dan domain.
- Zod schema untuk data eksternal; tipe diturunkan dengan `z.infer`.
- Fungsi metrik murni, deterministik, tanpa side effect.
- Nama variabel/tipe bahasa Inggris; copy UI bahasa Indonesia; field dataset tetap snake_case.
- Komponen `PascalCase`; file komponen `kebab-case.tsx`; util `camelCase.ts`.
- Gunakan early return; hindari nested ternary.
- Komentar hanya untuk formula/edge case non-obvious; sertakan referensi PRD.
- Jangan meninggalkan `console.log` di production.
- Jangan menangkap error tanpa aksi; tampilkan/log dengan konteks.

---

## 10. Performance

- Static export; core data sekali fetch.
- Reviews lazy; CoT tidak dimuat.
- ECharts dynamic import + tree-shaking.
- `useMemo` untuk filter/agregasi; signature filter stabil.
- Jangan render ulang seluruh halaman saat hover.
- Canvas untuk chart; `large: true` untuk scatter.
- Budget: first-load JS ≤350 KB gzip; core ≤1,2 MB gzip; filter update ≤150 ms desktop/300 ms mobile.
- Jalankan bundle analyzer dan Lighthouse sebelum rilis.
- Jangan mengorbankan definisi metrik demi kecepatan.

---

## 11. Testing dan Quality Gates

### 11.1 Wajib lulus sebelum merge

```bash
npm run lint
npm run typecheck
npm run data:validate
npm test
npm run test:e2e
npm run build
```

### 11.2 Test yang wajib ada

- Data contract: skema, jumlah baris, null, duplikat, checksum, rumus netto/rasio, panjang ulasan.
- Unit: sum/avg/rate/share, filter OR/AND, tanggal inklusif, binning, delta pp, topic regex, formatter, CSV escaping.
- Component: KPI, filter bar, chart card table toggle, empty state, data notes.
- E2E: 7 route, filter lintas halaman, URL share, reset, empty state, chart click filter, export, detail, mobile.
- Accessibility: axe tanpa critical violation.
- Performance: Lighthouse budget.

### 11.3 Nilai acuan

Gunakan nilai di PRD §14.5. Jangan mengubah test reference untuk “menyesuaikan” implementasi yang salah. Jika data source berubah, perbarui lock, test, dan PRD secara eksplisit.

### 11.4 Definition of Done

- Semua acceptance criteria PRD §14.6 lulus.
- Tidak ada data dummy/hardcoded.
- Semua chart punya tabel fallback, PNG, empty state.
- Semua filter URL-synced dan konsisten.
- Semua metrik memakai helper terpusat.
- Tidak ada regression aksesibilitas.
- Dokumentasi diperbarui.

---

## 12. Deployment

- Target: static export; Vercel direkomendasikan.
- Node 22 LTS.
- `prebuild` menjalankan ETL + validasi.
- Jangan deploy CSV mentah atau CoT.
- Jangan menambahkan secret/env rahasia.
- Header keamanan sesuai PRD §15.3.
- GitHub Pages: gunakan `basePath`/`assetPrefix` dan helper URL data.
- Rollback ke deployment sebelumnya jika data/visual rusak.

---

## 13. Alur Perubahan

1. Baca PRD dan AGENTS.
2. Identifikasi halaman/metrik yang terpengaruh.
3. Jika definisi/ruang lingkup berubah: update PRD + minta persetujuan.
4. Update ETL/schema jika field berubah.
5. Implementasi selector murni + test unit.
6. Implementasi UI + chart + tabel fallback.
7. Jalankan quality gates.
8. Update dokumentasi/acceptance jika perlu.
9. Deploy.

**Jangan** memulai implementasi halaman penuh sebelum PRD disetujui.

---

## 14. Larangan Keras

- ❌ Data dummy, mock, faker, angka placeholder.
- ❌ Hardcode KPI/chart value.
- ❌ Mengubah CSV sumber.
- ❌ Menghapus baris anomali.
- ❌ Menghitung ulang churn/loyalitas/sensitivitas.
- ❌ Menyebut netto sebagai laba/pendapatan produk.
- ❌ Membuat conversion/profit/ROAS/CLV/cohort/sentiment/SLA/jarak.
- ❌ Peta choropleth, word cloud, analisis sentimen.
- ❌ Menampilkan CoT di v1.
- ❌ Backend/API/database.
- ❌ Chart library selain ECharts.
- ❌ Filter state tersembunyi di luar URL.
- ❌ Chart tanpa tabel fallback/empty state.
- ❌ Warna hardcoded di halaman.
- ❌ `dangerouslySetInnerHTML` untuk ulasan.
- ❌ Menambah halaman/fitur tanpa update PRD.

---

## 15. Perintah yang Direncanakan

```bash
npm run dev            # development
npm run data:build     # ETL CSV → public/data
npm run data:validate  # validasi sumber + payload
npm run lint
npm run typecheck
npm test               # unit/component
npm run test:e2e       # Playwright
npm run build          # production/static
npm run start          # preview static (jika tersedia)
```

Jika script belum ada, buat sesuai kebutuhan dan dokumentasikan di `package.json`. Jangan mengklaim perintah sudah berjalan jika belum.

---

## 16. Catatan Dataset yang Tidak Boleh Dilupakan

- 10.000 transaksi; 29 kolom; 0 null; 0 duplikat ID.
- Rentang 1 Feb 2024–22 Okt 2026; 33 bulan; Oktober 2026 parsial (207 baris).
- Netto = bruto − voucher + ongkir − subsidi (100% cocok).
- 5.151 baris netto > bruto karena ongkir.
- 88 baris rasio diskon >100%; 27 di-cap 1,5.
- 1.003 baris tanpa voucher/subsidi.
- 1.972 teks ulasan unik; 8.028 baris duplikat teks.
- Rating sangat terkait status keterlambatan; jangan menyimpulkan kualitas produk tanpa konteks.
- Churn tidak bisa diturunkan dari skor loyalitas karena rentang tumpang tindih.
- Tidak ada customer ID, seller ID, SKU, COGS, sessions, koordinat, atau promised delivery date.

---

**Patuhi PRD. Jangan berimprovisasi pada data. Jangan mengarang metrik.**
