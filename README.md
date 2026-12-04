# UMKM E-Commerce Consumer Analytics

Dashboard Business Intelligence statis untuk menganalisis 10.000 transaksi UMKM e-commerce Indonesia. Seluruh angka dihitung di browser dari payload CSV yang dihasilkan saat build; tidak ada backend, database, API, atau data sintetis.

## Halaman

| Route | Isi |
| --- | --- |
| `/overview` | KPI ringkasan, tren bulanan, pangsa platform, kategori, provinsi, dan risiko churn |
| `/consumer-behavior` | Demografi usia/gender, kelompok usia, perilaku belanja, kanal dan pembayaran |
| `/product-platform` | Kategori produk, platform, metode pembayaran, matriks kategori × platform |
| `/spending-promotion` | Nilai bruto/neto, beban diskon agregat, binning rasio diskon, sensitivitas ongkir |
| `/geographic-logistics` | Choropleth 38 provinsi, arus penjual → pembeli, ekspedisi, keterlambatan |
| `/loyalty-churn` | Repeat order, loyalitas, kategori churn, rating, churn × keterlambatan |
| `/data-explorer` | Pencarian `transaksi_id`, tabel 13 kolom, sorting, pagination, ekspor CSV |

Filter global (periode, tahun, bulan, provinsi pembeli/penjual, kategori, platform, gender, kelompok usia, pembayaran, status kirim, repeat order, risiko churn) tersimpan di URL dan berlaku di semua halaman. Klik chart atau provinsi untuk menambah filter; chip filter dapat dihapus satu per satu.

## Stack

- Next.js 15 (App Router, static export) + React 19 + TypeScript strict
- Tailwind CSS 3.4 + primitive shadcn-style di `src/components/ui/`
- Apache ECharts 5.6 (`echarts/core`, tree-shaken) untuk seluruh chart
- Leaflet untuk choropleth provinsi (client-only, GeoJSON 38 provinsi)
- PapaParse untuk parsing CSV di browser
- Vitest untuk unit test

## Data

- Sumber tidak berubah: `data/raw/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv` (10.000 baris × 29 kolom).
- `scripts/prepare-data.mjs` memverifikasi checksum, jumlah baris/kolom, ID unik, null, rumus neto, diskon, rating, usia, dan kardinalitas; lalu memproyeksikan **24 kolom yang diizinkan** ke `public/data/umkm-transactions.csv`.
- Kolom yang tidak pernah dikirim ke browser, ditampilkan, atau diekspor: `teks_ulasan_konsumen`, `panjang_karakter_ulasan`, `jumlah_kata_ulasan`, `penalaran_konsumen_cot`, `posterior_confidence`.
- `public/data/meta.json` memuat checksum sumber, jumlah baris, rentang tanggal, bulan parsial, dan quality report.
- Checksum sumber: `8916CF2CF6966FD00B2A6C4BEC9745FBEDC7EDA9A430D2DC61031F822D9A04D3`.

### Definisi penting

- Neto = bruto − voucher platform + ongkos kirim riil − subsidi gratis ongkir. Neto termasuk ongkir bersih dan **bukan laba**.
- Beban diskon = `(SUM(voucher) + SUM(subsidi)) ÷ SUM(bruto)`, bukan rata-rata rasio per baris.
- Repeat order, late delivery, rating, dan churn dihitung pada level transaksi, bukan pelanggan unik.
- `kategori_risiko_churn`, `skor_loyalitas_pelanggan`, dan `indeks_sensitivitas_ongkir` adalah field dataset; tidak dihitung ulang.
- Kelompok usia: Gen Z 17–27, Milenial 28–43, Gen X 44–60.
- Oktober 2026 adalah bulan parsial (207 transaksi, sampai 22 Oktober 2026).

## Menjalankan lokal

Prasyarat: Node.js 22 LTS.

```bash
npm install
npm run data:prepare   # verifikasi CSV sumber + tulis public/data
npm run data:validate  # verifikasi ulang tanpa menulis payload
npm run dev            # http://localhost:3000
```

Perintah lain:

```bash
npm run typecheck
npm run lint
npm test
npm run build          # prebuild menjalankan data:prepare, lalu static export ke out/
npm run preview        # serve out/ secara lokal
npm run clean          # hapus cache .next
npm run dev:clean      # hapus cache .next lalu jalankan dev
```

### Troubleshooting cache `.next`

`npm run build` selalu menghapus `.next` lebih dulu agar tidak memakai artefak basi. Jangan menjalankan `npm run dev` dan `npm run build` pada saat yang sama: keduanya memakai folder `.next` yang sama, sehingga server dev dapat gagal dengan pesan seperti `Cannot find module './xxx.js'` atau `Fast Refresh had to perform a full reload`.

Jika pesan tersebut muncul:

1. Hentikan server dev (Ctrl+C).
2. Jalankan `npm run clean`.
3. Jalankan `npm run dev` kembali.

Halaman error dapat diuji ulang dengan `npm run build` (sudah bersih otomatis) lalu `npm run preview`.

## Deploy ke Vercel

Proyek ini memakai `output: "export"`, jadi hasil build adalah HTML/CSS/JS statis di `out/`. Tidak ada backend, API route, database, atau environment variable.

### Opsi A — Vercel CLI (tanpa GitHub)

Jalankan dari root proyek:

```bash
npx vercel@latest login
npx vercel@latest          # deploy preview
npx vercel@latest --prod   # deploy production
```

Saat pertama kali, jawab prompt:

- **Set up and deploy?** Yes
- **Which scope?** pilih akun/team
- **Link to existing project?** No
- **Project name:** bebas, misalnya `umkm-ecommerce-analytics`
- **In which directory is your code located?** `./`
- **Want to modify these settings?** No (biarkan Vercel memakai `npm run build`)

Vercel menjalankan build di cloud, termasuk `prebuild` → `npm run data:prepare` yang memverifikasi checksum CSV sumber.

### Opsi B — GitHub + dashboard Vercel

Repositori ini belum berupa repo Git. Dari root proyek:

```bash
git init
git add .
git commit -m "UMKM e-commerce analytics dashboard"
git branch -M main
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```

Lalu:

1. Buka [vercel.com/new](https://vercel.com/new), impor repositori.
2. **Framework Preset:** Next.js (terdeteksi otomatis).
3. **Root Directory:** `./`.
4. **Build Command:** biarkan default dari `package.json` (`npm run build`).
5. **Output Directory:** biarkan default. Jangan diisi `out`; preset Next.js menangani static export secara otomatis. Jika dashboard memaksa override, pilih framework **Other** dan isi `out`.
6. **Environment Variables:** kosong.
7. Klik **Deploy**.

### Yang perlu diperhatikan

- **Node 22** dipin lewat `engines.node` (`22.x`) yang dibaca Vercel; `.nvmrc` memudahkan versi yang sama di lokal.
- File CSV sumber 14,27 MB di `data/raw/` **wajib ikut ter-commit** karena dipakai saat build. Checksum-nya dipin; `.gitattributes` menandai `*.csv` sebagai `-text` agar Git tidak mengubah CRLF menjadi LF dan membuat validasi checksum gagal di Vercel.
- `vercel.json` menambahkan header keamanan (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) dan cache untuk `/data/*` serta `/geojson/*`.
- Payload publik hanya `public/data/umkm-transactions.csv` (24 kolom, ±2,45 MB) dan `meta.json`; CSV mentah 29 kolom tidak pernah disajikan ke browser.
- Hobby plan cukup karena tidak ada server runtime. Perhatikan bandwidth bulanan: pemuatan pertama mengunduh payload data ±2,45 MB (setelah kompresi CDN biasanya jauh lebih kecil).
- Rollback: buka **Deployments** di Vercel, pilih deployment stabil sebelumnya, lalu **Promote to Production**.

Untuk GitHub Pages di sub-path, set `basePath`/`assetPrefix` di `next.config.ts` dan `NEXT_PUBLIC_BASE_PATH` agar fetch data serta GeoJSON memakai prefix yang benar.

Static export tidak membutuhkan server runtime; seluruh halaman dapat dilayani dari CDN.

## Kualitas

- `npm run typecheck`, `npm run lint`, dan `npm test` (46 unit test) lulus.
- `npm run build` menghasilkan static export untuk seluruh route.
- Audit axe-core (WCAG 2.1 A/AA) pada tujuh route: 0 violation.
- Diuji pada viewport 1440, 1024, 768, dan 390 tanpa horizontal overflow level halaman.
- Setiap chart memiliki tabel alternatif, unduhan PNG, empty state, dan tooltip; klik chart/provinsi menambah filter URL.

## Struktur

```text
data/raw/                 CSV sumber (tidak diubah)
public/data/              payload 24 kolom + meta.json (hasil ETL)
public/geojson/           batas 38 provinsi + provenance
scripts/prepare-data.mjs  validasi dan proyeksi data
src/app/(dashboard)/      tujuh route dashboard
src/components/           layout, chart, filter, tabel, UI primitive
src/lib/data/             parse, cache, agregasi
src/lib/filters/          semantik filter dan sinkronisasi URL
src/lib/charts/           theme + option builder murni
tests/unit/               test data, filter, format, ekspor
```

## Batasan

- Dataset tidak memiliki `customer_id`, `seller_id`, `sku`, COGS, sesi, koordinat, atau promised delivery date. Karena itu tidak ada customer unik, CLV, cohort retention, margin, ROAS, CAC, conversion rate, jarak kirim, atau SLA.
- Churn adalah kategori pada dataset, bukan prediksi. Loyalitas dan churn tidak dapat saling diturunkan karena rentangnya tumpang tindih.
- Rating sangat terkait status keterlambatan; dashboard menampilkan pola deskriptif, bukan klaim sebab-akibat.
- Arus peta adalah pasangan provinsi penjual–pembeli, bukan rute atau jarak pengiriman.
- `rasio_efektivitas_diskon` dibatasi (cap) 1,5 pada dataset; 27 baris melebihi 1,5 dan di-cap, sehingga 28 baris menampilkan nilai tepat 1,5.
- Halaman `PRD.md` memuat spesifikasi produk awal yang sebagian telah digantikan oleh brief implementasi terbaru (tujuh route di atas, choropleth, dan pipeline CSV 24 kolom). Definisi metrik dan larangan data pada PRD tetap berlaku.
