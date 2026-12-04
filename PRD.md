# PRD — UMKM E-Commerce Consumer Analytics

**Versi:** 1.0 (Draft untuk review)  
**Tanggal:** 3 Desember 2026  
**Status:** Perencanaan selesai, **belum diimplementasikan**  
**Sumber data:** `public/Data/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv`  
**Bentuk produk:** Dashboard Business Intelligence statis, 7 halaman, berbasis Next.js + Apache ECharts

---

## 1. Ringkasan Eksekutif

**UMKM E-Commerce Consumer Analytics** adalah dashboard Business Intelligence untuk membaca perilaku konsumen dan performa transaksi UMKM Indonesia dari satu snapshot dataset e-commerce. Produk ini menjawab pertanyaan: kategori apa yang menyumbang nilai transaksi terbesar, platform mana yang paling sehat, di mana risiko pengiriman dan churn terkonsentrasi, serta bagaimana ulasan konsumen terdistribusi.

Dashboard terdiri dari **7 halaman** dengan **global filter** yang konsisten di seluruh halaman, **KPI cards**, **visualisasi ECharts**, **tabel pendukung**, **ekspor CSV/PNG**, dan **catatan kualitas data**. Seluruh angka berasal dari dataset CSV yang tersedia; tidak ada data dummy, angka placeholder, atau metrik yang direkayasa.

### Keputusan produk utama

1. **Client-side analytics** untuk 10.000 transaksi. Tidak ada database, API, atau backend pada v1.
2. **Build-time ETL**: CSV divalidasi, dibersihkan seperlunya, diturunkan field analitiknya, lalu dipecah menjadi payload core + reviews. File CSV mentah tidak dikirim ke browser.
3. **Churn, loyalitas, dan sensitivitas ongkir memakai field dataset apa adanya.** Tidak dihitung ulang dan tidak diubah definisinya.
4. **Tidak ada peta choropleth.** Analisis provinsi memakai peringkat, komposisi wilayah, dan heatmap rute karena dataset berisi 38 provinsi (termasuk provinsi Papua baru) dan tidak menyediakan koordinat/GeoJSON.
5. **Tidak ada klasifikasi sentimen.** Halaman ulasan hanya menampilkan distribusi rating, panjang ulasan, status pengiriman, frekuensi penyebutan tema berbasis kamus kata kunci, dan data eksplorasi. Ini mencegah klaim sentimen yang tidak didukung label dataset.
6. **Default filter adalah seluruh data** (1 Feb 2024–22 Okt 2026). Pengguna dapat memilih preset 30/90 hari, 12 bulan, tahun, atau rentang kustom.

---

## 2. Latar Belakang dan Tujuan Produk

### 2.1 Latar belakang

Pelaku UMKM yang berjualan di beberapa marketplace menghadapi data transaksi yang tersebar, istilah metrik yang tidak konsisten, dan kesulitan menghubungkan performa penjualan dengan pengalaman pelanggan. Dataset yang tersedia sudah diperkaya dengan atribut perilaku konsumen: nilai transaksi, diskon, ongkos kirim, keterlambatan, rating, repeat order, usia, gender, ulasan, sensitivitas ongkir, skor loyalitas, kategori churn, rasio efektivitas diskon, penalaran konsumen, dan posterior confidence.

Namun atribut yang banyak tidak otomatis menghasilkan keputusan. Dibutuhkan lapisan produk yang:

- menyatukan metrik dengan definisi yang eksplisit;
- memisahkan fakta transaksi dari interpretasi;
- menampilkan kualitas data dan batasan analisis;
- memungkinkan pengguna menelusuri dari angka agregat ke transaksi dan ulasan;
- menghindari klaim kausal yang tidak didukung dataset.

### 2.2 Tujuan produk

| Tujuan | Indikator keberhasilan produk |
|---|---|
| Memberi satu layar kesehatan bisnis | Pengguna dapat melihat nilai transaksi, repeat order, keterlambatan, rating, dan risiko churn dalam < 10 detik |
| Menjelaskan komposisi nilai | Kontribusi kategori, platform, wilayah, dan pembayaran dapat dibandingkan dalam ≤ 2 klik |
| Menemukan risiko operasional | Late delivery rate dan konsentrasi wilayah/ekspedisi terlihat tanpa mengunduh data |
| Menghubungkan pengalaman dan retensi | Pengguna dapat membandingkan rating, repeat order, loyalitas, dan churn per segmen |
| Menjaga kepercayaan data | Semua KPI memiliki definisi, sumber field, dan catatan kualitas data |
| Menjaga integritas implementasi | Tidak ada angka dummy; semua visual dapat direkonsiliasi ke dataset |

### 2.3 Non-goals v1

- Bukan sistem transaksi, CRM, atau alat operasional.
- Tidak melakukan prediksi churn, forecasting, atau machine learning.
- Tidak menghitung laba, margin, ROAS, CAC, CLV, konversi, atau retensi kohort.
- Tidak menampilkan data real-time; ini snapshot historis.
- Tidak ada login/otorisasi aplikasi. Proteksi akses, jika diperlukan, dilakukan di level hosting.
- Tidak ada penulisan data, upload, atau edit dataset dari UI.
- Tidak ada peta choropleth, word cloud, atau analisis sentimen otomatis.

---

## 3. Kondisi Workspace Saat Ini

### 3.1 Audit workspace

| Item | Kondisi |
|---|---|
| Working directory | `D:\My Data ALL\Downloads\umkm-ecommerce-analytics` |
| Isi folder | Hanya `public/Data/` |
| `package.json` | Tidak ada |
| Folder `src/`, `app/`, `components/` | Tidak ada |
| Project Next.js | **Belum tersedia** |
| Git repository | Bukan repository Git |
| Node.js | v24.14.1 |
| npm | 11.11.0 |
| Python (untuk profiling) | 3.12.2, pandas 2.2.3 |

**Implikasi:** implementasi dimulai dari scaffold Next.js baru. Dataset harus dipertahankan; scaffold tidak boleh menimpa atau mengubah isi CSV.

### 3.2 File dataset

| Properti | Nilai |
|---|---|
| Path saat ini | `public/Data/indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv` |
| Ukuran | 14.963.359 byte (± 15 MB) |
| Encoding | UTF-8 tanpa BOM |
| Baris data | 10.000 |
| Kolom | 29 |
| Delimiter | Koma |
| Format timestamp | `YYYY-MM-DD HH:mm:ss` (tanpa timezone) |
| Rentang tanggal | 1 Feb 2024 11:27:50 — 22 Okt 2026 19:21:52 |
| SHA-256 | `8916CF2CF6966FD00B2A6C4BEC9745FBEDC7EDA9A430D2DC61031F822D9A04D3` |
| Duplikasi `transaksi_id` | 0 |
| Nilai null | 0 di semua kolom |
| Baris duplikat penuh | 0 |

**Catatan:** nama file memuat `_2026`, tetapi data dimulai Februari 2024. Rentang aktual harus selalu diambil dari data, bukan dari nama file.

---

## 4. Profil dan Kamus Data

### 4.1 Ringkasan kardinalitas

| Dimensi | Jumlah nilai | Nilai |
|---|---:|---|
| `kategori_produk` | 7 | Kuliner & Makanan Ringan Khas; Fashion Muslim & Batik; Kecantikan & Herbal Lokal; Kriya & Kerajinan Tangan; Kopi & Minuman Olahan; Peralatan Rumah Tangga Lokal; Aksesoris & Souvenir Daerah |
| `platform_ecommerce` | 5 | TikTok Shop Tokopedia; Shopee Indonesia; Lazada Indonesia; Blibli; WhatsApp Business & Instagram Shop |
| `provinsi_penjual` | 38 | Seluruh provinsi dalam dataset, termasuk Papua Barat Daya, Papua Pegunungan, Papua Selatan, Papua Tengah |
| `provinsi_pembeli` | 38 | Sama dengan daftar provinsi penjual |
| `wilayah_pengiriman` | 4 | Antar-Pulau Jawa-Luar Jawa; Antar-Kota Satu Pulau; Wilayah Tertinggal / 3T; Intra-Kota |
| `metode_pembayaran` | 5 | ShopeePay / GoPay / OVO / DANA; QRIS Bank / E-Wallet; Paylater / Cicilan Digital; Virtual Account Bank; Cash on Delivery / COD |
| `layanan_ekspedisi` | 7 | J&T Express; Shopee Xpress; JNE; SiCepat; Anteraja; Pos Indonesia; Paxel |
| `status_keterlambatan_pengiriman` | 3 | Tepat Waktu; Terlambat 1-2 Hari; Terlambat Kritis >3 Hari |
| `rating_produk` | 5 | 1, 2, 3, 4, 5 |
| `status_repeat_order` | 2 | Ya; Tidak |
| `gender_pembeli` | 2 | Perempuan; Laki-laki |
| `kategori_risiko_churn` | 4 | Rendah; Sedang; Tinggi; Kritis |

### 4.2 Kamus data lengkap

| # | Field | Tipe | Null | Unique | Rentang / nilai | Peran di produk |
|---:|---|---|---:|---:|---|---|
| 1 | `transaksi_id` | string | 0 | 10.000 | `TRX_UMKM_2026_00001` … `TRX_UMKM_2026_10000` | Primary key; grain = 1 baris = 1 transaksi |
| 2 | `kategori_produk` | string | 0 | 7 | 7 kategori | Dimensi kategori |
| 3 | `platform_ecommerce` | string | 0 | 5 | 5 platform | Dimensi platform |
| 4 | `provinsi_penjual` | string | 0 | 38 | 38 provinsi | Dimensi asal penjual; filter lanjutan |
| 5 | `provinsi_pembeli` | string | 0 | 38 | 38 provinsi | Dimensi tujuan pembeli; filter utama |
| 6 | `wilayah_pengiriman` | string | 0 | 4 | 4 kategori wilayah | Dimensi logistik; **field dataset, bukan turunan** |
| 7 | `nilai_transaksi_bruto_idr` | integer | 0 | 1.174 | 15.000–1.500.000; total 3.196.933.000 | Nilai sebelum voucher/subsidi; komponen GMV bruto |
| 8 | `diskon_voucher_platform_idr` | integer | 0 | 51 | 0–50.000; total 167.644.000 | Diskon voucher; additif |
| 9 | `ongkos_kirim_riil_idr` | integer | 0 | 15 | 9.000–120.000; total 391.123.000 | Ongkir aktual; pass-through, bukan pendapatan produk |
| 10 | `subsidi_gratis_ongkir_idr` | integer | 0 | 17 | 0–120.000; total 159.402.000 | Subsidi ongkir; selalu ≤ ongkir per baris |
| 11 | `nilai_transaksi_netto_idr` | integer | 0 | 1.189 | 13.000–1.551.000; total 3.261.010.000 | Bruto − voucher + ongkir − subsidi; **termasuk ongkir** |
| 12 | `metode_pembayaran` | string | 0 | 5 | 5 label agregat | Dimensi pembayaran |
| 13 | `layanan_ekspedisi` | string | 0 | 7 | 7 ekspedisi | Dimensi logistik |
| 14 | `durasi_pengiriman_hari` | integer | 0 | 18 | 1–18 hari; rata-rata 5,11 | Metrik durasi |
| 15 | `status_keterlambatan_pengiriman` | string | 0 | 3 | Tepat Waktu; Terlambat 1-2 Hari; Terlambat Kritis >3 Hari | Metrik keterlambatan |
| 16 | `rating_produk` | integer | 0 | 5 | 1–5; rata-rata 4,1428 | Metrik kepuasan; bukan sentimen |
| 17 | `status_repeat_order` | string | 0 | 2 | Ya; Tidak | Metrik repeat order level transaksi |
| 18 | `usia_pembeli` | integer | 0 | 44 | 17–60; rata-rata 38,56 | Dimensi demografi |
| 19 | `gender_pembeli` | string | 0 | 2 | Perempuan; Laki-laki | Dimensi demografi |
| 20 | `teks_ulasan_konsumen` | string | 0 | 1.972 | 164–372 karakter | Konten ulasan; ditampilkan verbatim |
| 21 | `panjang_karakter_ulasan` | integer | 0 | 154 | 164–372 | Metrik panjang ulasan; **sama dengan panjang teks** |
| 22 | `jumlah_kata_ulasan` | integer | 0 | 28 | 23–54 | Metrik jumlah kata; **sama dengan split kata** |
| 23 | `timestamp_transaksi` | string/datetime | 0 | 10.000 | 2024-02-01 11:27:50 — 2026-10-22 19:21:52 | Grain waktu; tanpa timezone |
| 24 | `indeks_sensitivitas_ongkir` | float | 0 | 93 | 0,06–0,98; rata-rata 0,6462 | Field dataset; **tidak dihitung ulang** |
| 25 | `skor_loyalitas_pelanggan` | float | 0 | 16 | 0,05–0,98; rata-rata 0,6898 | Field dataset; **tidak dihitung ulang** |
| 26 | `kategori_risiko_churn` | string | 0 | 4 | Rendah; Sedang; Tinggi; Kritis | Field dataset; **tidak diturunkan dari skor loyalitas** |
| 27 | `rasio_efektivitas_diskon` | float | 0 | 3.105 | 0–1,5; rata-rata 0,1676 | Proxy beban diskon; **dibatasi 1,5** |
| 28 | `penalaran_konsumen_cot` | string | 0 | 10.000 | Narasi per transaksi; total ± 9,58 MB UTF-8 | Tidak ditampilkan di v1; disimpan di source |
| 29 | `posterior_confidence` | float | 0 | 74 | 0,917–0,99; rata-rata 0,9646 | Metadata keyakinan dataset; ditampilkan di detail transaksi, bukan KPI utama |

### 4.3 Bukti rumus dan konsistensi

**Rumus nilai netto — cocok 100% dari 10.000 baris:**

```text
nilai_transaksi_netto_idr
  = nilai_transaksi_bruto_idr
  − diskon_voucher_platform_idr
  + ongkos_kirim_riil_idr
  − subsidi_gratis_ongkir_idr
```

Konsekuensinya:

- 5.151 baris memiliki `netto > bruto` karena ongkir bersih ditambahkan.
- 1.003 baris memiliki voucher dan subsidi ongkir sama dengan 0; rasio diskon = 0.
- `netto` **bukan laba** dan **bukan pendapatan produk**. Ongkir adalah pass-through.

**Rumus rasio efektivitas diskon — cocok untuk 9.973 baris, dengan cap pada 27 baris:**

```text
rasio_efektivitas_diskon
  = min(
      (diskon_voucher_platform_idr + subsidi_gratis_ongkir_idr)
        / nilai_transaksi_bruto_idr,
      1.5
    )
```

- 88 baris memiliki rasio > 1,0.
- 27 baris memiliki rasio mentah > 1,5 sehingga di-cap menjadi 1,5.
- Total 28 baris menampilkan nilai tepat 1,5 (27 hasil cap dan 1 baris yang rasio mentahnya tepat 1,5).
- Nilai maksimum field adalah 1,5; jangan menganggap 1,5 sebagai nilai mentah tanpa batas.
- Rasio ini adalah **proxy beban diskon**, bukan bukti kausal bahwa diskon meningkatkan penjualan.

**Konsistensi lain:**

- `panjang_karakter_ulasan` = panjang teks ulasan: 100% cocok.
- `jumlah_kata_ulasan` = jumlah kata hasil split: 100% cocok.
- `subsidi_gratis_ongkir_idr` ≤ `ongkos_kirim_riil_idr`: 100% baris.
- `diskon_voucher_platform_idr` ≤ `nilai_transaksi_bruto_idr`: 100% baris.
- `Intra-Kota` selalu memiliki provinsi penjual = provinsi pembeli (643 dari 643 baris).
- `Antar-Kota Satu Pulau` tidak pernah memiliki provinsi yang sama (0 dari 3.113 baris).

### 4.4 Anomali dan batasan data yang wajib ditampilkan

| Temuan | Angka | Perlakuan produk |
|---|---:|---|
| Baris dengan rasio diskon > 100% | 88 | Tetap ditampilkan; beri catatan bahwa subsidi dapat melebihi bruto |
| Baris dengan rasio diskon di-cap 1,5 | 27 | Chart memakai field apa adanya; badge “capped 150%” |
| Baris tanpa voucher dan tanpa subsidi | 1.003 | Tetap dihitung; rasio 0; jangan dibuang |
| Baris dengan netto > bruto | 5.151 | Bukan anomali; jelaskan ongkir bersih |
| Teks ulasan duplikat | 8.028 baris; 1.972 teks unik | Jangan deduplikasi transaksi; tema dihitung per transaksi |
| Bulan Oktober 2026 parsial | 207 transaksi; s.d. 22 Okt | Tandai “parsial” pada chart bulanan; jangan bandingkan sebagai bulan penuh |
| `posterior_confidence` tidak dijelaskan sumbernya | 0,917–0,99 | Tampilkan sebagai metadata dataset di detail; jangan jadikan KPI |
| Tidak ada `customer_id` | — | “Repeat order” adalah flag transaksi, bukan retensi kohort pelanggan |
| Tidak ada `seller_id`, `sku`, `cogs`, `sessions` | — | Tidak ada analisis per penjual, stok, margin, konversi, atau ROAS |
| Timestamp tanpa timezone | — | Diperlakukan sebagai tanggal kalender naif; jangan klaim WIB/WITA/WIT |

### 4.5 Pola data yang memengaruhi interpretasi

- Rating dan keterlambatan sangat terstruktur: transaksi “Tepat Waktu” hanya memiliki rating 3–5; “Terlambat 1-2 Hari” hanya 1–4; “Terlambat Kritis >3 Hari” hanya 1–3. Karena itu, rating tidak boleh langsung ditafsirkan sebagai kualitas produk tanpa mempertimbangkan pengiriman.
- Kategori churn tidak memiliki batas skor loyalitas yang bersih. Contoh: “Rendah” memiliki skor 0,70–0,98; “Tinggi” 0,22–0,65; “Kritis” 0,05–0,48. **Gunakan field churn, jangan menurunkan churn dari skor loyalitas.**
- 80,2% ulasan menyebut setidaknya satu tema pengiriman jika kata “sampai” dan “kurir” dimasukkan. Karena itu, tema ulasan harus disajikan sebagai frekuensi penyebutan, bukan sentimen.
- Tidak ada metadata sampling. Jangan menggeneralisasi temuan ke seluruh populasi UMKM Indonesia.

---

## 5. Target Pengguna

### 5.1 Persona utama

| Persona | Kebutuhan | Halaman yang paling relevan |
|---|---|---|
| **Pemilik UMKM / manajer bisnis** | Melihat kesehatan bisnis, kategori andalan, platform terbesar, dan risiko utama | Ringkasan Eksekutif, Nilai Transaksi & Diskon |
| **Analis e-commerce / growth** | Membandingkan kategori, platform, diskon, pembayaran, dan retensi | Nilai Transaksi & Diskon, Kategori, Platform |
| **Tim operasional & logistik** | Menemukan wilayah/ekspedisi dengan keterlambatan dan biaya tinggi | Geografi & Logistik |
| **Tim CRM / loyalitas** | Memahami repeat order, churn, loyalitas, dan demografi | Pelanggan & Loyalitas |
| **Tim customer experience** | Menelusuri rating, ulasan, dan hubungannya dengan pengiriman | Ulasan & Transaksi |
| **Konsultan/pendamping UMKM** | Menyusun rekomendasi berbasis data dengan definisi yang jelas | Semua halaman + Catatan Data |

### 5.2 Pertanyaan kunci yang harus terjawab

1. Berapa nilai transaksi bruto/neto dan bagaimana komposisinya?
2. Kategori dan platform mana yang menyumbang nilai terbesar dan memiliki retensi terbaik?
3. Di mana konsentrasi pembeli dan penjual?
4. Seberapa besar beban diskon dan subsidi ongkir?
5. Wilayah/ekspedisi mana yang paling sering terlambat?
6. Seberapa besar segmen repeat order dan risiko churn?
7. Bagaimana distribusi rating, panjang ulasan, dan tema yang disebut konsumen?
8. Transaksi mana yang mendasari sebuah angka agregat?

---

## 6. Ruang Lingkup Fitur

### 6.1 In scope — P0 (wajib)

| Fitur | Deskripsi |
|---|---|
| 7 halaman dashboard | Ringkasan, Nilai Transaksi & Diskon, Kategori, Platform, Geografi & Logistik, Pelanggan & Loyalitas, Ulasan & Transaksi |
| Global filter | 14 dimensi filter, URL state, chip aktif, reset, preset tanggal |
| KPI cards | Nilai, unit, subteks, definisi, arah delta yang benar |
| Visualisasi ECharts | Bar, line, area, donut, scatter/bubble, heatmap, stacked bar, boxplot |
| Tabel pendukung | Tabel agregat per halaman + tabel transaksi/ulasan dengan pencarian, sort, pagination |
| Review explorer | Pencarian teks, filter global, detail transaksi, metadata dataset |
| Ekspor | CSV hasil filter, CSV ulasan, PNG per chart |
| Catatan data | Sheet metadata, checksum, cakupan, anomali, definisi |
| Empty/loading/error states | Tanpa data dummy; reset filter dan retry |
| Responsif | Desktop, tablet, mobile; sidebar menjadi sheet |
| Aksesibilitas | Keyboard, fokus, kontras, label, tabel alternatif untuk chart |
| Testing | Unit, data contract, komponen, E2E, aksesibilitas, performance budget |
| Deployment statis | Next.js static export; tanpa backend |

### 6.2 P1 (boleh ditunda hanya dengan persetujuan)

- Dark mode penuh (token chart, tabel, dan filter).
- Perbandingan periode yang dapat dipilih manual (bukan hanya previous equal-length window).
- Penyimpanan “saved view” di localStorage.
- Detail `penalaran_konsumen_cot` dengan lazy chunk.
- Ekspor PDF.
- Peta choropleth dengan GeoJSON yang selaras 38 provinsi.

### 6.3 Out of scope

- Login, multi-tenant, role-based access control.
- Database, API server, real-time ingestion, scheduled refresh.
- Prediksi churn/forecasting, rekomendasi otomatis, LLM chat.
- Analisis sentimen, topic modeling probabilistik, NPS.
- Perhitungan laba, margin, CAC, CLV, ROAS, konversi, kohort retensi.
- Edit/hapus data dari UI.
- Peta, koordinat, jarak tempuh, atau optimasi rute.

---

## 7. Arsitektur Informasi dan Navigasi

### 7.1 Tujuh halaman

| # | Route | Judul | Pertanyaan utama |
|---:|---|---|---|
| 1 | `/` | Ringkasan Eksekutif | Bagaimana kesehatan bisnis secara keseluruhan? |
| 2 | `/nilai-transaksi` | Nilai Transaksi & Diskon | Dari mana nilai datang dan berapa beban diskon? |
| 3 | `/kategori` | Kategori Produk | Kategori mana yang bernilai, memuaskan, dan retentif? |
| 4 | `/platform` | Platform E-Commerce | Platform mana yang unggul dan bagaimana perilakunya? |
| 5 | `/logistik` | Geografi & Logistik | Di mana pembeli/penjual terkonsentrasi dan di mana keterlambatan? |
| 6 | `/pelanggan` | Pelanggan & Loyalitas | Seberapa kuat retensi dan siapa yang berisiko churn? |
| 7 | `/ulasan` | Ulasan & Transaksi | Apa yang dikatakan konsumen dan transaksi mana pendukungnya? |

### 7.2 Pengelompokan sidebar

- **Ikhtisar:** Ringkasan Eksekutif
- **Komersial:** Nilai Transaksi & Diskon; Kategori Produk; Platform E-Commerce
- **Pelanggan:** Pelanggan & Loyalitas; Ulasan & Transaksi
- **Operasional:** Geografi & Logistik

### 7.3 Layout global

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Sidebar │ Topbar: judul halaman · data s.d. · Catatan Data · Ekspor   │
│         ├────────────────────────────────────────────────────────────┤
│         │ Filter bar: tanggal · platform · kategori · Filter lain   │
│         │ Chip filter aktif · Reset                                 │
│         ├────────────────────────────────────────────────────────────┤
│         │ KPI grid                                                   │
│         │ ┌──────────────────────┐ ┌──────────────────────┐         │
│         │ │ Chart card           │ │ Chart card           │         │
│         │ │ judul · aksi · chart │ │ judul · aksi · chart │         │
│         │ └──────────────────────┘ └──────────────────────┘         │
│         │ Tabel pendukung                                            │
│         ├────────────────────────────────────────────────────────────┤
│         │ Footer: sumber, rentang, jumlah baris, versi data          │
└──────────────────────────────────────────────────────────────────────┘
```

### 7.4 Prinsip navigasi

- Navigasi antar halaman **mempertahankan global filter** lewat query string.
- Pencarian `q` di halaman Ulasan bersifat lokal dan tidak ikut ke halaman lain.
- Setiap halaman memiliki `metadata` judul/deskripsi sendiri.
- Tidak ada halaman login pada v1.

---

## 8. Global Filtering

### 8.1 Daftar filter

| Filter | Field | Tipe UI | Nilai | Default |
|---|---|---|---|---|
| Periode | `timestamp_transaksi` (date part) | Date range + preset | 1 Feb 2024–22 Okt 2026 | Seluruh data |
| Platform | `platform_ecommerce` | Multi-select searchable | 5 platform | Semua |
| Kategori | `kategori_produk` | Multi-select searchable | 7 kategori | Semua |
| Provinsi pembeli | `provinsi_pembeli` | Multi-select searchable | 38 provinsi | Semua |
| Provinsi penjual | `provinsi_penjual` | Multi-select searchable | 38 provinsi | Semua |
| Wilayah pengiriman | `wilayah_pengiriman` | Multi-select | 4 nilai | Semua |
| Metode pembayaran | `metode_pembayaran` | Multi-select | 5 label | Semua |
| Ekspedisi | `layanan_ekspedisi` | Multi-select | 7 ekspedisi | Semua |
| Status keterlambatan | `status_keterlambatan_pengiriman` | Multi-select | 3 status | Semua |
| Rating | `rating_produk` | Multi-select | 1–5 | Semua |
| Repeat order | `status_repeat_order` | Multi-select | Ya/Tidak | Semua |
| Gender | `gender_pembeli` | Multi-select | Perempuan/Laki-laki | Semua |
| Usia | `usia_pembeli` | Range slider | 17–60 | 17–60 |
| Risiko churn | `kategori_risiko_churn` | Multi-select | 4 kategori | Semua |

**Pencarian ulasan:** `q` (hanya halaman `/ulasan`) — substring case-insensitive pada teks ulasan dan `transaksi_id`.

### 8.2 Semantik filter

- **Dalam satu dimensi:** OR. Contoh: platform `Shopee Indonesia` atau `TikTok Shop Tokopedia`.
- **Antar dimensi:** AND. Contoh: platform Shopee **dan** kategori Fashion **dan** pembeli DKI Jakarta.
- **Tidak ada pilihan = semua nilai.**
- **Tanggal inklusif** untuk `from` dan `to` berdasarkan bagian tanggal (`YYYY-MM-DD`), bukan konversi timezone.
- **Usia inklusif** pada `ageMin` dan `ageMax`.
- **Filter churn** memakai field `kategori_risiko_churn` apa adanya; tidak dihitung dari loyalitas.
- **Filter tidak mengubah dataset**; hanya menyaring baris.

### 8.3 Perilaku UI

- Perubahan filter langsung diterapkan; tidak ada tombol “Apply” di desktop.
- Di mobile, filter dibuka dalam sheet; perubahan tetap langsung, dengan tombol “Tutup”.
- Multi-select memiliki pencarian untuk provinsi (38 opsi) dan daftar checkbox.
- Chip filter aktif ditampilkan di bawah filter bar; setiap chip dapat dihapus.
- Tombol “Reset” mengembalikan seluruh filter global ke default. Pencarian `q` memiliki tombol hapus sendiri.
- Filter bar menampilkan “Menampilkan X dari 10.000 transaksi”.
- Jika hasil 0: tampilkan empty state, bukan chart kosong atau angka 0 palsu.
- Opsi filter berasal dari seluruh dataset, bukan dari hasil filter saat ini, agar opsi tidak saling menghilang. Jumlah hasil ada di ringkasan filter.

### 8.4 Preset tanggal (relatif ke `dateMax` dataset = 22 Okt 2026)

| Preset | Rentang |
|---|---|
| Semua data | 2024-02-01 — 2026-10-22 |
| 30 hari terakhir data | 2026-09-23 — 2026-10-22 |
| 90 hari terakhir data | 2026-07-25 — 2026-10-22 |
| 12 bulan terakhir data | 2025-10-23 — 2026-10-22 |
| Tahun 2024 | 2024-02-01 — 2024-12-31 |
| Tahun 2025 | 2025-01-01 — 2025-12-31 |
| Tahun 2026 | 2026-01-01 — 2026-10-22 |
| Bulan terakhir data | 2026-10-01 — 2026-10-22 (parsial) |

### 8.5 URL state

Query parameter:

```text
from, to, platform, category, buyerProvince, sellerProvince, region,
payment, courier, delay, rating, repeat, gender, ageMin, ageMax, churn, q
```

- Multi-value dipisahkan koma dan di-URL-encode.
- Nilai tidak valid diabaikan dan dibersihkan dari URL.
- Jika `from > to`, tanggal ditukar; jika di luar cakupan, di-clamp.
- Jika `ageMin > ageMax`, nilai ditukar; di-clamp ke 17–60.
- Perubahan filter memakai `router.replace` dengan `scroll: false` agar history tidak penuh.
- Tombol “Salin tautan” menyalin URL saat ini.
- Navigasi sidebar mempertahankan query global; `q` dibuang saat pindah halaman.
- URL adalah **sumber kebenaran** filter. Tidak ada state filter tersembunyi di localStorage.

### 8.6 Filter dan delta KPI

- Delta hanya dihitung jika rentang tanggal dibatasi dan periode pembanding tersedia penuh di dalam dataset.
- Periode pembanding = jumlah hari kalender yang sama tepat sebelum `from`.
- Jika `from` berada di awal dataset atau default “Semua data”, delta disembunyikan dan ditampilkan “—”.
- Untuk metrik aditif (nilai, jumlah): delta persen.
- Untuk rate (repeat, late, churn): delta dalam **percentage point (pp)**.
- Untuk rata-rata (rating, loyalitas, durasi): delta dalam **poin absolut**.
- Arah warna mengikuti `goodDirection` metrik: late/churn turun = baik; repeat/neto naik = baik; rating naik = baik.
- Jika nilai pembanding 0 atau tidak ada, tampilkan “—”, bukan pembagian tak terdefinisi.

---

## 9. Business Metrics dan Rumus

### 9.1 Definisi dasar

Untuk hasil filter dengan `N` transaksi:

```text
sumX = Σ x_i
avgX = sumX / N
rate(kondisi) = count(kondisi) / N
share(part) = part / total
```

Semua nilai uang adalah integer rupiah. Tidak ada pembulatan di tahap agregasi; pembulatan hanya di tampilan.

### 9.2 Tabel metrik

| Metrik | Rumus | Grain / catatan |
|---|---|---|
| Jumlah Transaksi | `COUNT(DISTINCT transaksi_id)` | 1 baris = 1 transaksi |
| Nilai Transaksi Bruto | `SUM(nilai_transaksi_bruto_idr)` | Alias tampilan: GMV Bruto; bukan laba |
| Diskon Voucher | `SUM(diskon_voucher_platform_idr)` | Additif |
| Subsidi Ongkir | `SUM(subsidi_gratis_ongkir_idr)` | Additif |
| Ongkos Kirim Riil | `SUM(ongkos_kirim_riil_idr)` | Pass-through |
| Nilai Transaksi Neto | `SUM(nilai_transaksi_netto_idr)` | Sudah termasuk ongkir bersih; bukan pendapatan produk/laba |
| AOV Bruto | `SUM(bruto) / N` | Rata-rata per transaksi |
| AOV Neto | `SUM(netto) / N` | Rata-rata per transaksi |
| Total Beban Diskon | `SUM(voucher) + SUM(subsidi)` | Voucher + subsidi ongkir |
| Beban Diskon Agregat | `(SUM(voucher) + SUM(subsidi)) / SUM(bruto)` | Weighted; **jangan** merata-ratakan rasio per baris |
| Ongkir Neto Dibayar Pembeli | `SUM(ongkir) − SUM(subsidi)` | Bisa 0 |
| Cakupan Subsidi Ongkir | `SUM(subsidi) / SUM(ongkir)` | 0–100%; null jika ongkir 0 |
| Rata-rata Ongkir | `SUM(ongkir) / N` | Per transaksi |
| Repeat Order Rate | `COUNT(status_repeat_order = 'Ya') / N` | Flag level transaksi; bukan retensi kohort |
| Late Delivery Rate | `COUNT(status ≠ 'Tepat Waktu') / N` | Termasuk terlambat 1-2 hari dan kritis |
| Critical Late Rate | `COUNT(status = 'Terlambat Kritis >3 Hari') / N` | Termasuk dalam late rate |
| On-Time Rate | `COUNT(status = 'Tepat Waktu') / N` | Komplemen late rate |
| Rata-rata Durasi Pengiriman | `SUM(durasi_pengiriman_hari) / N` | Hari |
| Rata-rata Rating | `SUM(rating_produk) / N` | Simple average per transaksi |
| Low Rating Rate | `COUNT(rating_produk ≤ 2) / N` | Rating 1–2 |
| Rata-rata Skor Loyalitas | `SUM(skor_loyalitas_pelanggan) / N` | Field dataset; bukan turunan |
| Rata-rata Sensitivitas Ongkir | `SUM(indeks_sensitivitas_ongkir) / N` | Field dataset; bukan turunan |
| High/Critical Churn Share | `COUNT(churn ∈ {Tinggi, Kritis}) / N` | Field dataset; bukan turunan loyalitas |
| Rata-rata Usia | `SUM(usia_pembeli) / N` | Tahun |
| Female Share | `COUNT(gender = 'Perempuan') / N` | Persentase transaksi |
| Jumlah Ulasan | `COUNT(review non-empty)` | 1 ulasan per transaksi pada dataset ini |
| Teks Ulasan Unik | `COUNT(DISTINCT teks_ulasan_konsumen)` | 1.972 pada dataset penuh |
| Rata-rata Panjang Ulasan | `SUM(panjang_karakter_ulasan) / N_review` | Karakter |
| Rata-rata Jumlah Kata | `SUM(jumlah_kata_ulasan) / N_review` | Kata |
| Topic Mention Rate | `COUNT(review cocok regex topik) / N_review` | Multi-label; bukan sentimen |
| Pangsa Kategori | `SUM(netto kategori) / SUM(netto)` | Dapat ditoggle ke jumlah transaksi |
| Pangsa Platform | `SUM(netto platform) / SUM(netto)` | Dapat ditoggle ke jumlah transaksi |
| Pangsa Provinsi | `SUM(netto provinsi) / SUM(netto)` | Berdasarkan `provinsi_pembeli` atau `provinsi_penjual` |
| Pangsa Wilayah Pengiriman | `COUNT(wilayah) / N` | Field dataset |
| Pangsa 3T | `COUNT(wilayah = 'Wilayah Tertinggal / 3T') / N` | Field dataset |
| Pangsa Antar-Pulau | `COUNT(wilayah = 'Antar-Pulau Jawa-Luar Jawa') / N` | Jangan generalisasi menjadi semua antar-pulau |
| Rata-rata Biaya per Ekspedisi | `SUM(ongkir) / COUNT` per ekspedisi | Bukan tarif resmi |
| Rata-rata Durasi per Ekspedisi | `SUM(durasi) / COUNT` per ekspedisi | Hari |
| Late Rate per Ekspedisi/Wilayah | `COUNT(late) / COUNT` per grup | Sama seperti late rate, grain grup |
| Jumlah Rute | `COUNT` per pasangan `provinsi_penjual → provinsi_pembeli` | Bukan jarak |
| Rata-rata Posterior Confidence | `SUM(posterior_confidence) / N` | Metadata dataset; bukan KPI utama |

### 9.3 Metrik yang **tidak boleh** dibuat

| Metrik terlarang | Alasan |
|---|---|
| Conversion rate | Tidak ada sessions/visitors |
| Traffic / page views | Tidak ada data web/app |
| Profit / margin | Tidak ada COGS/biaya |
| ROAS / CAC | Tidak ada ad spend |
| CLV | Tidak ada customer ID |
| Cohort retention | Tidak ada customer ID; repeat hanya flag transaksi |
| NPS / sentiment score | Tidak ada label NPS/sentimen |
| Inventory turnover | Tidak ada SKU/stok |
| Seller ranking | Tidak ada seller ID |
| Jarak pengiriman | Tidak ada koordinat |
| SLA compliance | Tidak ada promised delivery date |
| Payment provider share | Label pembayaran agregat, bukan provider individual |

### 9.4 Aturan pembulatan dan tampilan

- Rupiah: tanpa desimal; tampilan ringkas memakai `rb`, `jt`, `miliar`; tooltip menampilkan nilai penuh `Rp 3.261.010.000`.
- Persentase: 1 desimal di kartu/chart; 2 desimal di tooltip/tabel detail.
- Rating: 2 desimal.
- Loyalitas/sensitivitas: 2 desimal.
- Durasi: 1 desimal.
- Delta rate: 1 desimal pp.
- Nilai `null`/tidak terdefinisi ditampilkan “—”, bukan 0.
- Jangan menampilkan angka yang tidak berasal dari dataset.

### 9.5 Aturan agregasi

- Rating, durasi, dan ongkir adalah **simple average per transaksi**, bukan weighted by nilai.
- Beban diskon KPI adalah **weighted aggregate**, bukan rata-rata dari `rasio_efektivitas_diskon`.
- Untuk distribusi rasio diskon, gunakan field per baris yang sudah di-cap.
- Untuk kategori/platform, pangsa default adalah pangsa nilai neto; toggle ke jumlah transaksi harus diberi label jelas.
- Semua chart mengikuti filter global; tidak ada benchmark tak terfilter yang tersembunyi.
- Garis kuadran pada scatter memakai rata-rata hasil filter saat ini, bukan konstanta hardcoded.

---

## 10. Spesifikasi Tujuh Halaman

**Konvensi umum untuk semua halaman:**

- KPI cards dapat diklik untuk membuka popover definisi (rumus + field).
- Setiap chart memiliki: judul, subjudul/definisi, tombol “Tabel” (fallback tabel), tombol “PNG”, dan empty state. Untuk scatter, tabel fallback berisi agregat per kategori/platform/ekspedisi, bukan 10.000 titik mentah.
- Tooltip menampilkan nilai penuh, jumlah transaksi, dan pangsa bila relevan.
- Klik elemen chart dapat menambah filter global jika disebutkan; selalu ada chip filter untuk membatalkan.
- Chart menggunakan warna semantik untuk churn, keterlambatan, dan rating; warna kategorikal untuk platform/kategori.
- Angka pada tabel dapat disortir; default urutan dijelaskan per halaman.

---

### 10.1 Halaman 1 — Ringkasan Eksekutif (`/`)

**Tujuan:** Memberi gambaran kesehatan bisnis dalam satu layar.

#### KPI (6)

| KPI | Nilai acuan tanpa filter | Subteks |
|---|---:|---|
| Jumlah Transaksi | 10.000 | 33 bulan data |
| Nilai Transaksi Neto | Rp 3.261.010.000 | AOV Neto Rp 326.101 |
| Repeat Order Rate | 41,24% | 4.124 transaksi “Ya” |
| Late Delivery Rate | 19,18% | 621 keterlambatan kritis |
| Rata-rata Rating | 4,14 | 8,99% rating 1–2 |
| High/Critical Churn Share | 18,51% | 1.851 transaksi |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| EX-01 | Tren Bulanan Transaksi & Nilai Neto | Composed chart: bar jumlah transaksi + line nilai neto, dual axis | `monthKey`; count dan sum netto; 33 bulan | Klik bulan → set periode bulan tersebut; Oktober 2026 diberi pola/dashed dan label “parsial” |
| EX-02 | Nilai Neto per Kategori | Horizontal bar, sorted desc | Sum netto per kategori; label pangsa | Klik bar → filter kategori; 7 bar |
| EX-03 | Pangsa Platform | Donut, center total | Sum netto per platform; toggle “Nilai Neto / Transaksi”; legend pangsa | Klik slice → filter platform; 5 slice |
| EX-04 | Distribusi Risiko Churn | Donut dengan warna semantik | Count dan pangsa 4 kategori churn | Klik slice → filter churn; tampilkan definisi “field dataset” |
| EX-05 | Top 10 Provinsi Pembeli | Horizontal bar | Sum netto per `provinsi_pembeli`, top 10; label pangsa | Klik bar → filter provinsi pembeli; 28 provinsi lain tidak ditampilkan, beri catatan |

#### Sorotan data (bukan chart)

Empat kartu teks yang dihitung dari data terfilter:

1. Kategori dengan neto terbesar + pangsa.
2. Platform dengan neto terbesar + pangsa.
3. Wilayah pengiriman dengan late rate tertinggi + selisih pp terhadap rata-rata.
4. Kategori churn dengan pangsa terbesar.

Aturan: jika hasil filter kosong, kartu sorotan tidak ditampilkan. Teks harus netral (“berdasarkan data terfilter”), tanpa klaim kausal.

#### Catatan halaman

- Tampilkan banner kecil: “Nilai neto termasuk ongkir setelah subsidi; bukan laba.”
- Tandai Oktober 2026 sebagai bulan parsial.
- Tidak ada delta KPI pada default seluruh data.

---

### 10.2 Halaman 2 — Nilai Transaksi & Diskon (`/nilai-transaksi`)

**Tujuan:** Menjelaskan komposisi nilai, beban diskon, dan metode pembayaran.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Nilai Transaksi Bruto | Rp 3.196.933.000 | Sebelum voucher/subsidi |
| Nilai Transaksi Neto | Rp 3.261.010.000 | Termasuk ongkir bersih |
| Total Beban Diskon | Rp 327.046.000 | Voucher + subsidi |
| Beban Diskon Agregat | 10,23% | Weighted terhadap bruto |
| AOV Neto | Rp 326.101 | Per transaksi |
| Ongkir Neto Dibayar Pembeli | Rp 231.721.000 | Ongkir − subsidi |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| RV-01 | Tren Nilai Bruto vs Neto | Dual line, same axis | Sum bruto dan sum netto per bulan | Tooltip selisih; tandai bulan parsial; klik bulan → filter periode |
| RV-02 | Tren Voucher & Subsidi Ongkir | Stacked bar | Sum voucher dan sum subsidi per bulan | Tooltip total beban diskon dan % terhadap bruto bulan itu |
| RV-03 | Distribusi Nilai Transaksi | Histogram 5 bin | Bin: < Rp100 rb; Rp100–249 rb; Rp250–499 rb; Rp500–999 rb; ≥ Rp1 jt; count + pangsa + sum netto | Tooltip AOV per bin; tidak ada filter klik |
| RV-04 | Rata-rata Neto per Kelas Rasio Diskon | Bar + line count, dual axis | Bin rasio: 0; 0–5%; 5–10%; 10–20%; 20–30%; 30–50%; 50–100%; >100%; avg netto dan count | Gunakan field capped; catatan “bukan kausalitas” |
| RV-05 | Komposisi Metode Pembayaran | Horizontal bar, toggle count/netto | 5 label agregat | Klik bar → filter pembayaran; tampilkan label asli, bukan pecahan provider |

#### Tabel

**Top 20 transaksi berdasarkan nilai neto** — kolom: ID, tanggal, kategori, platform, pembeli, penjual, bruto, voucher, ongkir, subsidi, netto, pembayaran, ekspedisi, durasi, status, rating, repeat. Sort default neto desc. Klik baris membuka **detail transaksi core** (tanpa teks ulasan); teks ulasan hanya dimuat di halaman Ulasan agar payload tetap ramping.

#### Callout kualitas data

- 88 transaksi memiliki rasio diskon > 100%.
- 27 transaksi di-cap pada 150%.
- 1.003 transaksi tidak memakai voucher/subsidi.
- 5.151 transaksi memiliki neto > bruto karena ongkir bersih.
- Rasio efektivitas diskon adalah proxy beban, bukan bukti kausalitas.

---

### 10.3 Halaman 3 — Kategori Produk (`/kategori`)

**Tujuan:** Membandingkan 7 kategori berdasarkan nilai, retensi, kepuasan, dan beban diskon.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Kategori Neto Teratas | Fashion Muslim & Batik | Rp 956.222.000; 29,32% dari neto |
| Nilai Neto | Rp 3.261.010.000 | Seluruh kategori |
| AOV Neto | Rp 326.101 | Per transaksi |
| Repeat Order Rate | 41,24% | Per transaksi |
| Rata-rata Rating | 4,14 | Simple average |
| Late Delivery Rate | 19,18% | Per transaksi |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| CT-01 | Nilai Neto per Kategori | Horizontal bar | Sum netto, pangsa, count | Klik bar → filter kategori |
| CT-02 | Tren Pangsa Kategori per Bulan | 100% stacked area | Pangsa netto 7 kategori per bulan | Tooltip nilai neto + pangsa; tandai bulan parsial |
| CT-03 | Matriks Kategori: Rating vs Repeat | Bubble scatter | x = repeat rate; y = avg rating; size = netto; color = late rate; label kategori | Garis kuadran = rata-rata hasil filter; tooltip semua metrik; klik bubble → filter kategori |
| CT-04 | Heatmap Kategori × Platform | Heatmap 7×5 | Sum netto per sel; toggle count/netto | Tooltip pangsa; klik sel → filter kategori + platform |
| CT-05 | Beban Diskon per Kategori | Stacked bar | Voucher + subsidi per kategori; label rasio terhadap bruto | Sorted desc; tooltip nominal dan % |
| CT-06 | Tabel Performa Kategori | Tabel 7 baris | Count, netto, pangsa, AOV, rating, repeat, late, high/critical churn, beban diskon | Sortable; default netto desc; baris dapat diklik → filter kategori |

#### Catatan halaman

- Matriks CT-03 harus menyebut bahwa sumbu x/y adalah rata-rata hasil filter, bukan target benchmark.
- Kategori dengan volume kecil (Aksesoris: 506 transaksi) tidak boleh disimpulkan sebagai “buruk” hanya dari rating; tampilkan count.
- Rating kategori dipengaruhi keterlambatan; lihat halaman Ulasan.

---

### 10.4 Halaman 4 — Platform E-Commerce (`/platform`)

**Tujuan:** Membandingkan 5 platform berdasarkan nilai, efisiensi, retensi, pembayaran, ekspedisi, dan rating.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Platform Neto Teratas | TikTok Shop Tokopedia | Rp 1.239.269.000; 38,00% dari neto |
| Nilai Neto | Rp 3.261.010.000 | Seluruh platform |
| AOV Neto | Rp 326.101 | Per transaksi |
| Repeat Order Rate | 41,24% | Per transaksi |
| Late Delivery Rate | 19,18% | Per transaksi |
| Rata-rata Rating | 4,14 | Simple average |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| PF-01 | Pangsa Neto vs Transaksi per Platform | Grouped horizontal bar | Dua seri: pangsa netto dan pangsa transaksi; 5 platform | Menunjukkan over/under-index; klik bar → filter platform |
| PF-02 | Tren Neto Bulanan per Platform | Multi-line | Sum netto per platform per bulan; toggle count/netto | 5 garis; legend; tooltip; bulan parsial ditandai |
| PF-03 | Matriks Platform: AOV vs Repeat | Bubble scatter | x = AOV netto; y = repeat rate; size = netto; color = late rate; label platform | Garis kuadran = rata-rata hasil filter; klik bubble → filter platform |
| PF-04 | Heatmap Platform × Metode Pembayaran | Heatmap 5×5 | Count transaksi; toggle netto | Tooltip pangsa; klik sel → filter platform + pembayaran |
| PF-05 | Komposisi Ekspedisi per Platform | 100% stacked horizontal bar | Pangsa count 7 ekspedisi di tiap platform | Tooltip count; tidak ada filter klik untuk menghindari dua filter sekaligus |
| PF-06 | Distribusi Rating per Platform | 100% stacked horizontal bar | Pangsa rating 1–5 per platform; warna semantik rating | Tooltip count; klik platform → filter |
| PF-07 | Tabel Performa Platform | Tabel 5 baris | Count, netto, pangsa, AOV, rating, repeat, late, churn tinggi+kritis, beban diskon | Sortable; default netto desc |

#### Catatan halaman

- Platform “WhatsApp Business & Instagram Shop” adalah satu label gabungan; jangan memecahnya menjadi dua kanal.
- PF-05 menjelaskan bahwa ekspedisi tersedia di semua platform; perbedaan adalah komposisi, bukan bukti kebijakan platform.
- Jangan membandingkan rating platform tanpa menampilkan count dan late rate.

---

### 10.5 Halaman 5 — Geografi & Logistik (`/logistik`)

**Tujuan:** Melihat konsentrasi geografis, komposisi wilayah, rute, biaya, durasi, dan keterlambatan.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Provinsi Pembeli Teratas | DI Yogyakarta | 1.057 transaksi; 10,57% |
| Pangsa 3T | 14,16% | Field `wilayah_pengiriman` |
| Pangsa Antar-Pulau | 48,28% | “Antar-Pulau Jawa-Luar Jawa” |
| Late Delivery Rate | 19,18% | Semua status terlambat |
| Rata-rata Durasi Pengiriman | 5,11 hari | Per transaksi |
| Cakupan Subsidi Ongkir | 40,76% | Subsidi / ongkir |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| LG-01 | Top 15 Provinsi Pembeli | Horizontal bar | Sum netto per `provinsi_pembeli`, top 15; toggle count/netto | Klik bar → filter provinsi pembeli; 23 provinsi lain diberi catatan |
| LG-02 | Top 15 Provinsi Penjual | Horizontal bar | Sum netto per `provinsi_penjual`, top 15; toggle count/netto | Klik bar → filter provinsi penjual; 23 provinsi lain diberi catatan |
| LG-03 | Komposisi Wilayah | Donut dengan toggle | Opsi A: wilayah pembeli turunan provinsi (7 grup); opsi B: `wilayah_pengiriman` (4 nilai) | Tooltip count/netto; label sumber “turunan” vs “field dataset” |
| LG-04 | Matriks Rute Provinsi | Heatmap top 12 × top 12 | Count transaksi per pasangan penjual → pembeli; top 12 pembeli dan top 12 penjual berdasarkan count hasil filter | Tooltip netto, late rate; klik sel → filter pembeli + penjual; rute lain di luar top 12 tidak ditampilkan |
| LG-05 | Peta Gelembung Ekspedisi | Bubble scatter | x = avg ongkir; y = avg durasi; size = count; color = late rate; 7 ekspedisi | Tooltip cakupan subsidi, avg rating; klik bubble → filter ekspedisi |
| LG-06 | Komposisi Keterlambatan | 100% stacked bar dengan toggle | Opsi A: 4 wilayah; opsi B: 7 ekspedisi; komposisi Tepat Waktu / Terlambat 1-2 / Kritis | Tooltip count; klik bar → filter wilayah/ekspedisi; klik segmen → filter status keterlambatan |
| LG-07 | Tabel Kinerja Ekspedisi | Tabel 7 baris | Count, netto, avg ongkir, avg durasi, late rate, critical rate, cakupan subsidi, rating, repeat | Sortable; default count desc |

#### Catatan halaman

- **Tidak ada peta choropleth.** Alasan: tidak ada GeoJSON/koordinat, dan 38 provinsi termasuk provinsi baru sehingga peta berisiko tidak selaras.
- “Pangsa Antar-Pulau” hanya merujuk nilai `Antar-Pulau Jawa-Luar Jawa`; jangan menamainya semua pengiriman antar-pulau.
- “3T” adalah nilai field, bukan klasifikasi yang dibuat aplikasi.
- Rute bukan jarak; tidak ada atribut jarak dalam dataset.
- Rata-rata ongkir bukan tarif resmi ekspedisi.

---

### 10.6 Halaman 6 — Pelanggan & Loyalitas (`/pelanggan`)

**Tujuan:** Membaca retensi, loyalitas, risiko churn, sensitivitas ongkir, dan demografi.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Repeat Order Rate | 41,24% | 4.124 transaksi “Ya” |
| Rata-rata Skor Loyalitas | 0,69 | Field dataset |
| High/Critical Churn Share | 18,51% | Tinggi + Kritis |
| Rata-rata Sensitivitas Ongkir | 0,65 | Field dataset |
| Female Share | 62,54% | 6.254 transaksi |
| Rata-rata Usia | 38,56 tahun | 17–60 |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| CU-01 | Distribusi Risiko Churn | Donut semantik | Count dan pangsa 4 kategori | Klik slice → filter churn; label “field dataset” |
| CU-02 | Distribusi Skor Loyalitas | Histogram 10 bin + stacked repeat | Bin 0,0–0,1 … 0,9–1,0; count per repeat Ya/Tidak | Tooltip count dan rata-rata; tidak ada filter klik |
| CU-03 | Risiko Churn per Kelompok Usia | 100% stacked horizontal bar | 5 kelompok usia × 4 churn | Klik kelompok → set filter usia; tooltip count |
| CU-04 | Repeat Rate per Kategori/Platform | Horizontal bar dengan toggle | Repeat rate per 7 kategori atau 5 platform; garis referensi overall | Klik bar → filter dimensi; tampilkan count |
| CU-05 | Matriks Usia × Gender | Heatmap 5×2 | Toggle count / repeat rate; tooltip count, repeat, avg loyalty | Klik sel → filter usia + gender |
| CU-06 | Loyalitas & Sensitivitas per Churn | Grouped bar | Avg loyalty dan avg sensitivity per 4 kategori churn | Skala 0–1; tooltip count; tidak ada klik |
| CU-07 | Tabel Segmen | Tabel 10 baris | Usia × gender: count, repeat, avg loyalty, high churn, rating, late rate | Sortable; default count desc |

#### Catatan halaman

- Churn **tidak** diturunkan dari skor loyalitas. Rentang skor antar kategori tumpang tindih; gunakan field `kategori_risiko_churn`.
- Skor loyalitas bukan probabilitas dan tidak memiliki dokumentasi formula di dataset.
- “Repeat order” adalah flag transaksi, bukan bukti pelanggan yang sama kembali.
- Jangan menampilkan “prediksi churn”; ini klasifikasi yang sudah ada di dataset.

---

### 10.7 Halaman 7 — Ulasan & Transaksi (`/ulasan`)

**Tujuan:** Menjelaskan distribusi rating, panjang ulasan, hubungan rating-pengiriman, tema yang disebut, serta menyediakan eksplorasi transaksi dan ulasan.

#### KPI (6)

| KPI | Nilai acuan | Catatan |
|---|---:|---|
| Jumlah Ulasan | 10.000 | 1 ulasan per transaksi |
| Teks Ulasan Unik | 1.972 | 8.028 baris memakai teks duplikat |
| Rata-rata Rating | 4,14 | 1–5 |
| Low Rating Rate | 8,99% | Rating 1–2 |
| Rata-rata Panjang Ulasan | 263,32 karakter | Field dataset |
| Rata-rata Jumlah Kata | 38,37 kata | Field dataset |

#### Visualisasi

| ID | Judul | Tipe | Data dan agregasi | Interaksi / catatan |
|---|---|---|---|---|
| RVW-01 | Distribusi Rating | Bar vertikal | Count dan pangsa rating 1–5; warna semantik | Klik bar → filter rating |
| RVW-02 | Rating per Status Pengiriman | 100% stacked horizontal bar | 3 status × 5 rating | Tooltip count; klik status → filter keterlambatan |
| RVW-03 | Panjang Ulasan per Rating | Boxplot | Min, Q1, median, Q3, max panjang karakter per rating; hitung dari data | Tooltip n dan kuartil; tidak ada klik |
| RVW-04 | Penyebutan Tema Ulasan | Horizontal bar + titik avg rating | 8 tema; count dan % dari jumlah ulasan; multi-label | Tooltip avg rating; label “frekuensi kata kunci, bukan sentimen” |
| RVW-05 | Tabel Ulasan | Tabel + pencarian + pagination | Kolom: tanggal, ID, kategori, platform, pembeli, rating, status kirim, panjang, cuplikan ulasan | Sort default tanggal desc; 25/50/100 per halaman; klik baris → detail |
| RVW-06 | Detail Transaksi | Drawer/sheet | Semua field inti + ulasan penuh + posterior confidence | `penalaran_konsumen_cot` tidak ditampilkan di v1 |

#### Kamus tema ulasan (deterministik, multi-label)

Gunakan pencocokan case-insensitive dengan word boundary. Satu ulasan dapat masuk beberapa tema.

| Tema | Kata kunci |
|---|---|
| Pengiriman | `pengiriman`, `kirim`, `dikirim`, `ekspedisi`, `ongkir`, `terlambat`, `lambat` |
| Kurir | `kurir` |
| Kualitas Produk | `kualitas`, `bahan`, `jahitan`, `tekstur`, `cacat`, `rapi`, `presisi`, `awet` |
| Harga & Nilai | `harga`, `mahal`, `murah`, `kantong`, `hemat` |
| Kemasan | `kemasan`, `packing`, `bubble wrap`, `kardus`, `dus` |
| Penjual & Layanan | `penjual`, `seller`, `pelayanan`, `respon`, `responsif`, `ramah`, `amanah` |
| Kesesuaian Pesanan | `sesuai`, `ukuran`, `warna`, `varian`, `pesanan` |
| Rasa & Aroma | `rasa`, `aroma`, `wangi`, `bau`, `gurih`, `enak`, `segar` |

**Contoh hasil pada dataset penuh (hanya referensi, bukan hardcode):**

| Tema | Count | % ulasan | Avg rating |
|---|---:|---:|---:|
| Pengiriman | 5.967 | 59,67% | 4,19 |
| Kurir | 2.860 | 28,60% | 4,44 |
| Kualitas Produk | 7.011 | 70,11% | 4,52 |
| Harga & Nilai | 1.420 | 14,20% | 4,35 |
| Kemasan | 3.125 | 31,25% | 4,33 |
| Penjual & Layanan | 5.535 | 55,35% | 4,36 |
| Kesesuaian Pesanan | 3.861 | 38,61% | 4,20 |
| Rasa & Aroma | 4.218 | 42,18% | 4,35 |

**Peringatan:** kata “cacat” sering muncul dalam kalimat positif seperti “tanpa cacat”. Karena itu, chart ini **bukan** sentimen dan tidak boleh diberi label “positif/negatif”.

#### Tabel dan detail

- Pencarian `q` mencocokkan teks ulasan dan `transaksi_id`.
- Filter global tetap berlaku.
- Klik baris membuka drawer berisi:
  - ID, timestamp, kategori, platform, provinsi penjual/pembeli, wilayah, ekspedisi, pembayaran;
  - bruto, voucher, ongkir, subsidi, netto, rasio diskon;
  - durasi, status keterlambatan, rating, repeat, usia, gender;
  - sensitivitas ongkir, loyalitas, churn, posterior confidence;
  - teks ulasan penuh.
- `penalaran_konsumen_cot` sengaja tidak dimuat di v1 untuk menjaga payload dan menghindari penyajian narasi turunan sebagai fakta. Field tetap ada di source dan dapat ditambahkan sebagai P1 dengan lazy chunk.
- Ekspor ulasan CSV mencakup teks ulasan; gunakan escaping CSV dan proteksi formula injection.

#### Catatan halaman

- 8.028 baris memakai teks ulasan duplikat; frekuensi tema dihitung per transaksi, bukan per teks unik.
- Rating dan keterlambatan memiliki pola kuat; jangan menyimpulkan kualitas produk hanya dari rating.
- Tidak ada analisis sentimen otomatis.

---

## 11. UI/UX Requirements

### 11.1 Prinsip desain

1. **Data first, dekorasi minimal.** Tidak ada gradasi ramai, 3D, atau animasi berlebihan.
2. **Satu bahasa:** UI berbahasa Indonesia; istilah teknis dataset tetap memakai nama field saat menjelaskan sumber.
3. **Definisi terlihat:** setiap KPI dan chart memiliki info definisi.
4. **Jangan menyesatkan:** bedakan nilai bruto/neto, rate/percentage point, field dataset/metrik turunan.
5. **Bisa ditelusuri:** dari agregat → tabel → detail transaksi.
6. **Hemat:** chart hanya menampilkan data yang relevan; top-N diberi label.

### 11.2 Design tokens

| Token | Nilai |
|---|---|
| Background | `#F8FAFC` |
| Card | `#FFFFFF` |
| Foreground | `#0F172A` |
| Muted foreground | `#64748B` |
| Border | `#E2E8F0` |
| Primary | `#0F766E` (teal) |
| Primary foreground | `#F0FDFA` |
| Accent | `#D97706` (amber) |
| Success | `#15803D` |
| Warning | `#CA8A04` |
| Destructive | `#B91C1C` |
| Radius | `0.75rem` (card), `0.5rem` (control) |
| Font sans | Geist Sans via `next/font` |
| Font mono | Geist Mono untuk angka/tabel teknis |

**Warna kategorikal chart (7):** `#0F766E`, `#2563EB`, `#D97706`, `#7C3AED`, `#DB2777`, `#0891B2`, `#65A30D`.

**Warna semantik:**

- Churn: Rendah `#15803D`; Sedang `#CA8A04`; Tinggi `#EA580C`; Kritis `#B91C1C`.
- Keterlambatan: Tepat Waktu `#15803D`; Terlambat 1-2 Hari `#D97706`; Terlambat Kritis `#B91C1C`.
- Rating: 1 `#B91C1C`; 2 `#EA580C`; 3 `#CA8A04`; 4 `#65A30D`; 5 `#15803D`.

### 11.3 Tipografi dan angka

- KPI value: 30–36px, semibold, `font-variant-numeric: tabular-nums`.
- Judul halaman: 24–28px.
- Judul chart: 16px semibold.
- Body: 14px.
- Tabel: 13–14px; angka rata kanan.
- Format `id-ID`; contoh `Rp 3.261.010.000`, `41,24%`, `4,14`, `5,1 hari`.
- Tampilan ringkas: `Rp 3,26 miliar`, `Rp 326,10 rb`, `Rp 956,22 jt`; tooltip selalu nilai penuh.

### 11.4 Komponen shadcn/ui yang direncanakan

`button`, `card`, `badge`, `separator`, `skeleton`, `alert`, `tooltip`, `popover`, `dialog`, `sheet`, `select`, `command`, `checkbox`, `slider`, `calendar`, `tabs`, `table`, `dropdown-menu`, `scroll-area`, `pagination`, `input`, `label`, `switch`, `sonner`.

### 11.5 Layout responsif

| Breakpoint | Perilaku |
|---|---|
| ≥ 1280px | Sidebar 260px; KPI 3 kolom; chart 2 kolom; tabel penuh |
| 1024–1279px | Sidebar 232px; KPI 3 kolom; chart 2 kolom |
| 768–1023px | Sidebar collapse; KPI 2 kolom; chart 1–2 kolom |
| < 768px | Sidebar jadi sheet; KPI 1–2 kolom; chart 1 kolom; filter jadi sheet; tabel scroll horizontal |
| < 480px | KPI 1 kolom; font chart diperkecil; legend chart bisa scroll/di bawah |

Tidak boleh ada horizontal scroll pada level halaman. Tabel boleh scroll di dalam container.

### 11.6 States

- **Loading:** skeleton KPI dan chart; tidak ada angka palsu.
- **Empty:** ilustrasi/ikon, “Tidak ada transaksi yang cocok dengan filter ini.”, tombol “Reset filter”.
- **Error data:** “Data gagal dimuat.”, tombol “Coba lagi”, detail teknis di disclosure.
- **Partial data:** badge amber “Parsial” + tooltip tanggal.
- **Capped ratio:** badge “Cap 150%” pada chart/definisi.
- **No delta:** “—” dengan tooltip “Periode pembanding tidak tersedia”.
- **Chart tanpa data:** sumbu tetap tampil? Tidak; tampilkan empty state di dalam card.

### 11.7 Aksesibilitas

- Target WCAG 2.1 AA.
- Semua kontrol dapat dioperasikan keyboard; focus ring terlihat.
- Chart memiliki `aria-label` deskriptif dan tombol “Tabel” untuk data alternatif.
- Jangan menggunakan warna sebagai satu-satunya pembeda; gunakan label/pattern.
- Tooltip dapat diakses lewat fokus atau tabel.
- Hormati `prefers-reduced-motion`; matikan animasi chart.
- Kontras teks minimal 4.5:1.
- Tabel memiliki caption/aria-label dan header yang benar.
- Urutan heading logis (h1 → h2 → h3).

### 11.8 Interaksi dan ekspor

- **Klik chart → filter** hanya pada chart yang dispesifikasikan; cursor pointer + tooltip “Klik untuk memfilter”.
- **Salin tautan** di topbar.
- **Ekspor CSV global:** baris hasil filter, field inti, tanpa teks ulasan/CoT.
- **Ekspor CSV ulasan:** hanya halaman Ulasan, termasuk teks ulasan.
- **Ekspor PNG:** per chart, resolusi 2×, background putih/transparan sesuai tema.
- **Nama file:** `umkm-analytics_<from>_<to>.csv`, `umkm-ulasan_<from>_<to>.csv`, `<chart-id>_<from>_<to>.png`.
- CSV: UTF-8 BOM, escaping kutip/koma/newline, proteksi formula injection (`=`, `+`, `-`, `@` di awal sel diberi `'`).

### 11.9 Copywriting dan disclaimer

- “Nilai neto mencakup ongkos kirim setelah subsidi; ini bukan laba.”
- “Rasio efektivitas diskon adalah proxy beban diskon, bukan bukti kausalitas.”
- “Kategori churn berasal dari field dataset; tidak dihitung ulang.”
- “Tema ulasan adalah frekuensi kata kunci, bukan klasifikasi sentimen.”
- “Data adalah snapshot historis; tidak diperbarui real-time.”
- “Oktober 2026 parsial sampai 22 Oktober 2026.”
- “Repeat order adalah flag transaksi, bukan retensi pelanggan.”

---

## 12. Technical Architecture

### 12.1 Stack

| Layer | Pilihan |
|---|---|
| Framework | Next.js (App Router, versi stabil yang dipin) |
| Bahasa | TypeScript strict |
| UI | Tailwind CSS + shadcn/ui |
| Chart | Apache ECharts via wrapper internal, tree-shaken |
| Data validation | Zod di build-time |
| CSV parsing | Papa Parse / csv-parse hanya di build script |
| State filter | React Context + URL query string, tanpa state library global |
| Testing | Vitest + Testing Library + Playwright + axe |
| Deployment | Static export, Vercel/Netlify/Cloudflare Pages |

### 12.2 Diagram alur

```text
data/raw/*.csv
    │
    ▼
scripts/build-data.ts
    ├─ validasi skema & tipe (Zod)
    ├─ validasi rumus & range
    ├─ derivasi field analitik
    ├─ quality report
    └─ tulis public/data/*.json (core, reviews, meta)
              │
              ▼
Next.js static app (client)
    ├─ DataProvider: fetch core sekali
    ├─ FilterProvider: URL + filter state
    ├─ selectors: filter & agregasi 10k baris
    ├─ EChart wrapper + option builders
    └─ DataTable / drawer / export
```

### 12.3 Struktur folder yang direncanakan

```text
.
├─ data/
│  └─ raw/
│     └─ indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv
├─ public/
│  └─ data/
│     ├─ meta.json
│     ├─ transactions.core.json
│     └─ reviews.json
├─ scripts/
│  ├─ build-data.ts
│  └─ validate-data.ts
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx
│  │  ├─ globals.css
│  │  └─ (dashboard)/
│  │     ├─ layout.tsx
│  │     ├─ page.tsx
│  │     ├─ nilai-transaksi/page.tsx
│  │     ├─ kategori/page.tsx
│  │     ├─ platform/page.tsx
│  │     ├─ logistik/page.tsx
│  │     ├─ pelanggan/page.tsx
│  │     ├─ ulasan/page.tsx
│  │     ├─ loading.tsx
│  │     └─ error.tsx
│  ├─ components/
│  │  ├─ layout/
│  │  ├─ dashboard/
│  │  ├─ charts/
│  │  ├─ filters/
│  │  ├─ tables/
│  │  └─ ui/
│  ├─ lib/
│  │  ├─ data/
│  │  ├─ metrics/
│  │  ├─ filters/
│  │  ├─ charts/
│  │  ├─ format/
│  │  ├─ constants/
│  │  └─ utils.ts
│  └─ types/
├─ tests/
│  ├─ unit/
│  ├─ component/
│  ├─ e2e/
│  └─ fixtures/
├─ PRD.md
└─ AGENTS.md
```

### 12.4 Data payload

**`transactions.core.json`** — 10.000 baris, tanpa teks ulasan dan CoT. Bentuk yang disarankan: columnar/array-of-arrays agar ringkas.

```json
{
  "version": 1,
  "columns": ["id", "date", "month", "category", "platform", "sellerProvince", "buyerProvince", "region", "bruto", "voucher", "shipping", "shippingSubsidy", "netto", "payment", "courier", "durationDays", "delayStatus", "rating", "repeat", "age", "gender", "sensitivity", "loyalty", "churn", "discountRatio", "posteriorConfidence"],
  "rows": [["TRX_UMKM_2026_00001", "2024-10-06", "2024-10", "...", 112000, 11000, 15000, 10000, 106000, "...", 4, "Tepat Waktu", 5, "Ya", 45, "Perempuan", 0.57, 0.98, "Rendah", 0.1875, 0.99]]
}
```

**`reviews.json`** — di-load hanya saat halaman `/ulasan` dibuka.

```json
{
  "version": 1,
  "columns": ["id", "date", "text", "charLength", "wordCount"],
  "rows": [["TRX_UMKM_2026_00001", "2024-10-06", "Paket mendarat ...", 272, 40]]
}
```

**`meta.json`** — metadata dan quality report.

```json
{
  "version": 1,
  "source": "indonesia_umkm_ecommerce_consumer_behavior_enriched_2026.csv",
  "sourceSha256": "8916CF2C...",
  "rowCount": 10000,
  "dateMin": "2024-02-01",
  "dateMax": "2026-10-22",
  "months": 33,
  "quality": {
    "nulls": 0,
    "duplicateIds": 0,
    "nettoFormulaMatches": 10000,
    "cappedDiscountRatios": 27,
    "discountRatioOver100": 88,
    "duplicateReviewRows": 8028,
    "uniqueReviewTexts": 1972,
    "partialMonths": ["2026-10"]
  }
}
```

**Catatan:** `penalaran_konsumen_cot` (9,58 MB) dan teks ulasan (2,63 MB) tidak boleh ikut payload core. CoT tidak dikirim ke browser pada v1. Teks ulasan hanya di `reviews.json`.

### 12.5 Build-time ETL

**Input:** `data/raw/*.csv` (setelah file dipindahkan dari `public/Data/`; isi tidak diubah).

**Langkah:**

1. Baca CSV UTF-8, delimiter koma, header.
2. Validasi 29 kolom persis; gagal jika ada yang hilang/berlebih.
3. Validasi tipe, range, dan null.
4. Validasi `transaksi_id` unik dan 10.000 baris.
5. Validasi checksum SHA-256 terhadap lock file.
6. Validasi rumus netto dan rasio diskon (toleransi 0,00005).
7. Validasi `panjang_karakter_ulasan` dan `jumlah_kata_ulasan`.
8. Validasi `subsidi ≤ ongkir`, `voucher ≤ bruto`.
9. Derivasi field:
   - `date`, `month`, `year`, `quarter`;
   - `ageGroup` (17–24, 25–34, 35–44, 45–54, 55–60);
   - `valueBand` (<100rb, 100–249rb, 250–499rb, 500–999rb, ≥1jt);
   - `isLate`, `isCriticalLate`, `onTime`;
   - `paymentFamily` (E-Wallet, QRIS, Paylater, Virtual Account, COD) — label asli tetap disimpan;
   - `buyerRegion`, `sellerRegion` (7 grup provinsi turunan);
   - `netShippingPaid = ongkir − subsidi`;
   - `discountRatioCapped` = field asli;
   - `isPartialMonth` dihitung saat agregasi, bukan per baris.
10. Hitung quality report.
11. Tulis payload deterministik (urutan baris = urutan CSV; tanpa timestamp yang berubah-ubah).
12. Tulis `meta.json`.
13. Gagal build jika validasi keras gagal; jangan pernah menulis data yang tidak valid.

**Pemetaan wilayah provinsi (turunan, untuk chart komposisi):**

- **Sumatera:** Aceh, Sumatera Utara, Sumatera Barat, Riau, Kepulauan Riau, Jambi, Bengkulu, Sumatera Selatan, Kep. Bangka Belitung, Lampung.
- **Jawa:** DKI Jakarta, Jawa Barat, Jawa Tengah, DI Yogyakarta, Jawa Timur, Banten.
- **Bali & Nusa Tenggara:** Bali, Nusa Tenggara Barat, Nusa Tenggara Timur.
- **Kalimantan:** Kalimantan Barat, Kalimantan Tengah, Kalimantan Selatan, Kalimantan Timur, Kalimantan Utara.
- **Sulawesi:** Sulawesi Utara, Sulawesi Tengah, Sulawesi Selatan, Sulawesi Tenggara, Sulawesi Barat, Gorontalo.
- **Maluku:** Maluku, Maluku Utara.
- **Papua:** Papua, Papua Barat, Papua Barat Daya, Papua Tengah, Papua Pegunungan, Papua Selatan.

Total 38 provinsi. Pemetaan ini hanya untuk agregasi tampilan; **jangan mengganti** `wilayah_pengiriman` yang merupakan field dataset terpisah.

### 12.6 Client-side data flow

- `DataProvider` fetch `transactions.core.json` sekali saat layout dashboard dimuat; simpan promise di module-level cache agar navigasi tidak refetch.
- Parse array-of-arrays menjadi objek typed sekali; simpan di memory.
- `FilterProvider` menyimpan filter, menyinkronkan URL, dan menghitung `filteredRows` dengan satu pass.
- Selector per halaman adalah fungsi murni yang menerima `filteredRows` dan mengembalikan data chart/tabel.
- `useMemo` berdasarkan signature filter; jangan menghitung agregasi di dalam JSX.
- Halaman `/ulasan` lazy-load `reviews.json`, lalu join dengan core berdasarkan `id` menggunakan `Map`.
- Tidak ada perhitungan ulang dataset saat hover/render chart; opsi chart di-memoize.
- Semua angka berasal dari `filteredRows`; tidak ada fallback demo.

### 12.7 Filter state

- Custom `useFilterState` + React Context; tanpa Zustand/Redux.
- Parse/serialize query params dengan schema Zod yang sama di server/client? Karena static, cukup di client.
- `router.replace` untuk update; `useSearchParams` dibungkus Suspense untuk kompatibilitas static export.
- Navigasi sidebar menggunakan helper `withFilters(href, searchParams)`; `q` dibuang.
- Filter signature = string stabil untuk memoization.

### 12.8 Chart architecture

- `src/components/charts/echart.tsx`: client component, dynamic import ECharts core, `ResizeObserver`, disposal.
- Registrasi modul: `BarChart`, `LineChart`, `PieChart`, `ScatterChart`, `HeatmapChart`, `BoxplotChart`; komponen `Tooltip`, `Legend`, `Grid`, `Dataset`, `DataZoom`, `MarkLine`, `VisualMap`, `Graphic`, `Title`; `CanvasRenderer`.
- `ChartCard`: judul, definisi, aksi (Tabel/PNG), chart, empty state, table fallback.
- Option builder murni di `src/lib/charts/options/`; tidak ada opsi chart inline di halaman.
- Warna dari `chart-theme.ts`; jangan hardcode warna di banyak tempat.
- Animasi 300ms; `animation: false` jika reduced motion.
- Scatter 10k: `large: true`, opacity, ukuran bubble proporsional dengan cap.
- Tooltip formatter memakai `formatCurrency`, `formatPercent`, `formatNumber`.

### 12.9 Table architecture

- Komponen `DataTable` generik: columns, rows, sorting, pagination, empty state.
- Sorting manual; tidak perlu library tabel berat.
- Pagination 25/50/100; default 25 untuk ulasan, 10–20 untuk tabel agregat.
- Sticky header; angka rata kanan; teks panjang truncate + tooltip.
- Baris transaksi/ulasan dapat diklik untuk membuka drawer.

### 12.10 Export architecture

- CSV dibuat di client dari `filteredRows`; serializer sendiri atau Papa Parse.
- PNG dari `echartsInstance.getDataURL({ pixelRatio: 2, backgroundColor: ... })`.
- Tidak ada upload ke server.
- Nama file dan isi mengikuti filter aktif.

### 12.11 Error handling

- Build: gagal keras pada schema/rumus invalid.
- Runtime: error boundary per route; data load error dengan retry.
- Chart error: fallback tabel + pesan; jangan menampilkan chart kosong.
- Jangan `catch` kosong atau menelan error.

### 12.12 Architecture Decision Records (ADR)

| ADR | Keputusan | Alasan |
|---|---|---|
| ADR-001 | Analytics client-side untuk 10k baris | Dataset kecil; filter interaktif; tidak perlu backend |
| ADR-002 | Build-time ETL + compact JSON | Menghindari parsing 15 MB CSV di browser; validasi terpusat |
| ADR-003 | Pisahkan core dan reviews | Teks ulasan 2,63 MB; CoT 9,58 MB; hanya load saat perlu |
| ADR-004 | CoT tidak ditampilkan v1 | Ukuran besar, redundan dengan metrik, risiko misinterpretasi narasi |
| ADR-005 | Churn/loyalitas/sensitivitas memakai field dataset | Tidak ada dokumentasi formula; menghindari metrik karangan |
| ADR-006 | Tidak ada peta choropleth | Tidak ada GeoJSON/koordinat; 38 provinsi termasuk provinsi baru |
| ADR-007 | Tidak ada sentimen otomatis | Tidak ada label sentimen; lexicon kata kunci menyesatkan jika disebut sentimen |
| ADR-008 | Direct ECharts + wrapper sendiri | Tree-shaking, kontrol penuh, menghindari wrapper berat |
| ADR-009 | URL sebagai sumber kebenaran filter | Shareable, back/forward, tanpa state tersembunyi |
| ADR-010 | Tanggal sebagai string `YYYY-MM-DD` | Tidak ada timezone di dataset; menghindari pergeseran hari |
| ADR-011 | Static export | Tidak ada backend; deploy murah, cepat, aman |
| ADR-012 | Simple average untuk rating/durasi/ongkir | Konsisten dengan level transaksi; tidak ada bobot yang diminta |

---

## 13. Performance Requirements

### 13.1 Budget

| Area | Target |
|---|---|
| First-load JS per route | ≤ 350 KB gzip (termasuk framework + ECharts chunk) |
| Core payload | ≤ 1,2 MB gzip; ≤ 3,5 MB raw |
| Reviews payload | ≤ 1,2 MB gzip; lazy load hanya di `/ulasan` |
| Meta payload | ≤ 10 KB |
| LCP (mobile Slow 4G, p75) | ≤ 2,5 detik |
| INP | ≤ 200 ms |
| CLS | ≤ 0,1 |
| Filter → chart update | ≤ 150 ms desktop; ≤ 300 ms mobile mid-tier |
| Initial parse core | ≤ 150 ms desktop; ≤ 400 ms mobile |
| Long task saat filter | Tidak ada > 200 ms |
| Lighthouse Performance | ≥ 90 desktop; ≥ 80 mobile |
| Lighthouse Accessibility | ≥ 95 |
| Memory | < 150 MB di mobile mid-tier |

### 13.2 Strategi

- Static export; HTML di-cache CDN.
- Data core di-fetch sekali; module-level cache.
- Reviews lazy-loaded; CoT tidak dimuat.
- ECharts di-dynamic-import; hanya modul yang dipakai.
- Chart di-render setelah container terlihat (IntersectionObserver) jika diperlukan.
- `useMemo` + signature filter; satu pass filtering.
- Hindari render ulang seluruh halaman saat tooltip/hover.
- Gunakan `canvas`, bukan SVG, untuk 10k scatter.
- `large: true` dan `progressive` untuk scatter besar.
- Gambar/OG image lokal, tidak ada remote font/image.
- Tidak ada library tabel/Chart berat tambahan.
- Bundel analyzer untuk memverifikasi chunk.

### 13.3 Cara verifikasi

- `next build` + `@next/bundle-analyzer`.
- Lighthouse CI pada production build.
- Playwright trace untuk filter interaction.
- Performance panel: ukur parse, filter, render.
- Uji pada viewport 390×844 dan perangkat mid-tier (CPU throttle 4×).

---

## 14. Testing dan Acceptance Criteria

### 14.1 Strategi testing

| Lapis | Tools | Fokus |
|---|---|---|
| Data contract | Vitest + script validasi | Skema, tipe, rumus, checksum, kualitas |
| Unit | Vitest | Metrik, filter, format, binning, topik |
| Component | Testing Library | KPI, filter, chart card, table, empty state |
| E2E | Playwright | 7 route, filter lintas halaman, URL, export, responsif |
| Accessibility | axe-core + manual | Keyboard, kontras, label, tabel alternatif |
| Visual | Playwright screenshot (opsional) | Layout 1440/1024/768/390 |
| Performance | Lighthouse CI | Budget |

### 14.2 Data contract tests

- 29 kolom persis, 10.000 baris.
- 0 null, 0 duplikat ID, 0 baris duplikat penuh.
- Checksum source cocok.
- Rumus netto cocok 10.000/10.000.
- Rasio diskon cocok untuk 9.973 baris; 27 baris di-cap menjadi 1,5 (28 baris menampilkan 1,5).
- `subsidi ≤ ongkir` dan `voucher ≤ bruto` untuk semua baris.
- `panjang_karakter` dan `jumlah_kata` cocok 100%.
- 38 provinsi unik di kedua kolom.
- 7 kategori, 5 platform, 4 wilayah, 5 pembayaran, 7 ekspedisi, 3 status, 4 churn.
- 1.972 teks ulasan unik; 8.028 baris duplikat teks.
- 2026-10 memiliki 207 baris dan ditandai parsial.
- Total acuan cocok (lihat 14.5).

### 14.3 Unit tests

- `sum`, `avg`, `rate`, `share` dengan N=0, N=1, dan data normal.
- Beban diskon agregat vs rata-rata rasio per baris (harus berbeda).
- Netto formula, ongkir neto, cakupan subsidi.
- Late/critical/on-time complement.
- Repeat rate, high churn share.
- Age group binning (17, 24, 25, 34, 35, 44, 45, 54, 55, 60).
- Value band binning (batas 100rb, 250rb, 500rb, 1jt).
- Filter OR dalam dimensi, AND antar dimensi.
- Date filter inklusif dan string-based.
- Previous period equal length; delta pp vs percent.
- Topik regex: word boundary, case-insensitive, multi-label, “tanpa cacat” tetap terhitung sebagai penyebutan.
- Formatter: `Rp`, persen, `—` untuk null.
- CSV escaping dan formula injection.
- Chart option builder: sorted desc, top N, label/pangsa.

### 14.4 E2E scenarios

1. Semua 7 route dapat dibuka langsung dan via sidebar.
2. Default menampilkan 10.000 transaksi dan KPI acuan.
3. Filter platform Shopee → semua halaman berubah; angka sesuai query manual.
4. Filter kategori + provinsi + rating (AND) → hasil sesuai.
5. Multi-select platform (OR) → hasil gabungan.
6. Reset mengembalikan default.
7. URL dibagikan → state filter sama.
8. Navigasi antar halaman mempertahankan filter.
9. Filter tanggal 2026-10-01..2026-10-22 → badge parsial muncul.
10. Filter tanpa hasil → empty state + reset.
11. Klik bar chart → filter aktif + chip.
12. Tabel fallback chart menampilkan data yang sama.
13. Ekspor CSV hasil filter → jumlah baris sesuai, kolom benar.
14. Ekspor PNG → file terunduh.
15. Halaman Ulasan: cari kata kunci → tabel terfilter; buka detail → field lengkap.
16. Mobile 390px: sidebar sheet, filter sheet, tidak ada overflow halaman.
17. Keyboard: tab melalui filter, chart, tabel; focus terlihat.
18. Axe: tidak ada critical violation.

### 14.5 Nilai acuan dataset penuh (tanpa filter)

**KPI dan total:**

| Metrik | Nilai |
|---|---:|
| Transaksi | 10.000 |
| Bruto | Rp 3.196.933.000 |
| Voucher | Rp 167.644.000 |
| Ongkir | Rp 391.123.000 |
| Subsidi ongkir | Rp 159.402.000 |
| Netto | Rp 3.261.010.000 |
| Total beban diskon | Rp 327.046.000 |
| Beban diskon agregat | 10,23% |
| AOV Neto | Rp 326.101 |
| AOV Bruto | Rp 319.693,30 |
| Ongkir neto dibayar | Rp 231.721.000 |
| Cakupan subsidi | 40,76% |
| Repeat order | 41,24% (4.124) |
| Late delivery | 19,18% (1.918) |
| Critical late | 6,21% (621) |
| On-time | 80,82% (8.082) |
| Avg rating | 4,1428 |
| Low rating (1–2) | 8,99% (899) |
| Avg loyalitas | 0,6898 |
| High/critical churn | 18,51% (1.851) |
| Avg sensitivitas | 0,6462 |
| Female share | 62,54% (6.254) |
| Avg usia | 38,5619 |
| Avg durasi | 5,1149 hari |
| Avg ulasan | 263,32 karakter; 38,37 kata |
| Teks ulasan unik | 1.972 |

**Distribusi churn:** Rendah 6.085; Sedang 2.064; Tinggi 1.283; Kritis 568.

**Distribusi rating:** 1 = 348; 2 = 551; 3 = 1.246; 4 = 3.035; 5 = 4.820.

**Kategori:**

| Kategori | Transaksi | Netto |
|---|---:|---:|
| Fashion Muslim & Batik | 2.379 | Rp 956.222.000 |
| Kriya & Kerajinan Tangan | 1.155 | Rp 871.431.000 |
| Kuliner & Makanan Ringan Khas | 2.865 | Rp 424.472.000 |
| Kecantikan & Herbal Lokal | 1.412 | Rp 351.069.000 |
| Peralatan Rumah Tangga Lokal | 704 | Rp 350.564.000 |
| Kopi & Minuman Olahan | 979 | Rp 212.318.000 |
| Aksesoris & Souvenir Daerah | 506 | Rp 94.934.000 |

**Platform:**

| Platform | Transaksi | Netto |
|---|---:|---:|
| TikTok Shop Tokopedia | 3.763 | Rp 1.239.269.000 |
| Shopee Indonesia | 3.469 | Rp 1.129.265.000 |
| Lazada Indonesia | 1.161 | Rp 359.383.000 |
| Blibli | 890 | Rp 291.030.000 |
| WhatsApp Business & Instagram Shop | 717 | Rp 242.063.000 |

**Wilayah pengiriman:** Antar-Pulau Jawa-Luar Jawa 4.828; Antar-Kota Satu Pulau 3.113; Wilayah Tertinggal / 3T 1.416; Intra-Kota 643.

**Pembayaran:** ShopeePay / GoPay / OVO / DANA 3.188; QRIS Bank / E-Wallet 2.617; Paylater / Cicilan Digital 1.774; Virtual Account Bank 1.397; Cash on Delivery / COD 1.024.

**Ekspedisi:** J&T Express 2.819; Shopee Xpress 2.440; JNE 1.859; SiCepat 1.379; Anteraja 731; Pos Indonesia 507; Paxel 265.

**Bulan parsial:** Oktober 2026 = 207 transaksi; netto Rp 61.072.000; tanggal maksimum 22 Okt 2026.

### 14.6 Acceptance criteria per halaman

| Halaman | Kriteria |
|---|---|
| Ringkasan Eksekutif | 6 KPI + 5 chart + 4 sorotan; nilai acuan cocok; Oktober 2026 parsial terlihat; klik chart memfilter |
| Nilai Transaksi & Diskon | 6 KPI + 5 chart + top 20; total diskon dan beban diskon cocok; callout 88/27/1.003/5.151 muncul |
| Kategori | 7 kategori; CT-01 s.d. CT-06; matriks dan heatmap; tabel 7 baris; pangsa menjumlah 100% |
| Platform | 5 platform; PF-01 s.d. PF-07; tabel 5 baris; pangsa neto menjumlah 100% |
| Geografi & Logistik | Top 15 pembeli/penjual; 4 wilayah; 7 ekspedisi; heatmap rute; tidak ada peta; klik filter |
| Pelanggan & Loyalitas | 4 churn; 5 age group; 2 gender; repeat/loyalty/sensitivity; churn tidak diturunkan |
| Ulasan & Transaksi | 10.000 ulasan; 1.972 unik; 8 tema; boxplot; search; detail; CoT tidak tampil |

### 14.7 Definition of Done

- Semua acceptance criteria di atas lulus.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build` hijau.
- `npm run data:validate` lulus.
- Tidak ada `any` yang tidak beralasan; tidak ada `console.log` di production.
- Tidak ada data dummy/hardcoded.
- Semua chart punya tabel fallback dan empty state.
- Aksesibilitas minimal tidak ada critical axe violation.
- Lighthouse memenuhi budget.
- Dokumentasi PRD/AGENTS diperbarui jika ada perubahan definisi.

---

## 15. Deployment Requirements

### 15.1 Target

- **Rekomendasi:** Vercel, static output.
- **Alternatif:** Netlify, Cloudflare Pages, GitHub Pages (dengan `basePath`/`assetPrefix`).
- Node.js 22 LTS; npm 10+.
- Tidak ada environment variable rahasia.

### 15.2 Build

```bash
npm ci
npm run data:validate
npm run data:build
npm run lint
npm run typecheck
npm test
npm run build
```

- `prebuild` menjalankan `data:build`.
- Output static: `out/`.
- Jika GitHub Pages: set `basePath`, `assetPrefix`, `trailingSlash: true`, dan helper URL data yang menghormati base path.
- Pastikan file `public/data/*.json` ikut output.

### 15.3 Cache dan header

| Aset | Cache |
|---|---|
| HTML | `no-cache` / revalidate |
| `/_next/static/*` | `public, max-age=31536000, immutable` |
| `/data/*.json` | `public, max-age=3600, stale-while-revalidate=86400`; idealnya hashed filename |
| Favicon/OG | 1 hari |

Header keamanan:

```text
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- Jangan gunakan `dangerouslySetInnerHTML` untuk ulasan.
- CSV export di client; tidak ada data yang dikirim ke server.

### 15.4 Dataset dan privasi

- Pindahkan CSV mentah dari `public/Data/` ke `data/raw/` saat implementasi. **Isi file tidak boleh diubah.**
- Jangan deploy CSV mentah 15 MB atau CoT 9,58 MB ke `public/`.
- Payload publik hanya core + reviews + meta.
- Tidak ada nama, email, telepon, atau alamat; data demografi hanya usia/gender.
- Teks ulasan tetap dapat dibaca publik; pastikan tidak ada PII tak sengaja sebelum deploy.
- Tidak ada cookie analytics pihak ketiga; gunakan analytics privacy-friendly jika diperlukan.

### 15.5 Monitoring dan rollback

- Vercel Analytics/Speed Insights untuk Core Web Vitals.
- Error tracking opsional (Sentry) dengan sampling.
- CI menjalankan data validation + build + E2E.
- Rollback instan ke deployment sebelumnya.
- Runbook update data:
  1. Ganti CSV di `data/raw/`.
  2. Perbarui checksum/lock dan nilai acuan jika data berubah.
  3. Jalankan `data:validate` + tests.
  4. Review PRD jika definisi/angka berubah.
  5. Deploy.
- Jangan mengubah dataset di runtime.

### 15.6 Browser support

- 2 versi terakhir Chrome, Edge, Firefox, Safari.
- iOS Safari 16+; Android Chrome 120+.
- Tidak mendukung IE.

---

## 16. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Dataset tidak memiliki customer ID | Retensi/churn tidak bisa dihitung sebagai kohort | Gunakan flag repeat order; jelaskan batasannya |
| Churn field tidak punya dokumentasi formula | Salah tafsir | Gunakan apa adanya; tampilkan disclaimer; jangan turunkan dari loyalitas |
| Rasio diskon capped 1,5 | Distribusi tampak terpotong | Badge “capped”; tampilkan 27 baris; jelaskan |
| 88 rasio >100% | Beban diskon terlihat ekstrem | Jangan cap aggregate; jelaskan subsidi ongkir |
| Rating sangat ditentukan keterlambatan | Kesimpulan kualitas produk salah | Tampilkan late rate; sarankan analisis per status kirim |
| 8.028 ulasan duplikat | Tema terlihat bias | Hitung per transaksi; tampilkan unique count |
| Tidak ada GeoJSON yang selaras | Peta salah/tidak lengkap | Gunakan bar/heatmap; jangan peta |
| Payload awal besar | LCP buruk | Split reviews; exclude CoT; compact JSON; lazy ECharts |
| Filter menghasilkan 0 | Chart kosong | Empty state + reset; jangan fallback dummy |
| Timezone tidak ada | Tanggal bergeser | String date-only; format UTC-safe; jangan klaim WIB |
| Interpretasi “efektivitas diskon” | Klaim kausal | Sebut proxy; scatter/bar tanpa klaim sebab-akibat |
| Data historis fixed | Pengguna mengira real-time | Label “snapshot”; tampilkan tanggal maximum |
| Mobile chart berat | Interaksi lambat | Canvas, tree-shaking, memoization, batas data |
| CSV injection saat ekspor | Risiko keamanan | Prefix sel berbahaya dengan `'` |
| Review text XSS | Risiko keamanan | Render sebagai text; tanpa HTML |

---

## 17. Rencana Implementasi (setelah PRD disetujui)

| Fase | Pekerjaan | Output |
|---:|---|---|
| 0 | Review PRD, keputusan terbuka, sign-off | PRD final |
| 1 | Scaffold Next.js/TS/Tailwind/shadcn; pindahkan CSV; ETL + validasi | Project dasar, data payload, data tests |
| 2 | App shell, sidebar, topbar, filter provider/URL, chart wrapper, KPI/ChartCard | Kerangka dashboard |
| 3 | Halaman 1–2 | Ringkasan + Nilai Transaksi |
| 4 | Halaman 3–4 | Kategori + Platform |
| 5 | Halaman 5–6 | Logistik + Pelanggan |
| 6 | Halaman 7 + detail + export | Ulasan + Transaksi |
| 7 | Aksesibilitas, performance, E2E, deployment | Rilis v1 |

**Jangan memulai fase 1 sebelum PRD dan keputusan terbuka disetujui.**

---

## 18. Keputusan yang Perlu Dikonfirmasi Sebelum Implementasi

| # | Keputusan | Rekomendasi |
|---:|---|---|
| 1 | Target deploy: Vercel/static vs GitHub Pages | Vercel static; GitHub Pages hanya jika perlu |
| 2 | Bahasa UI | Indonesia sepenuhnya |
| 3 | Default filter | Seluruh data (1 Feb 2024–22 Okt 2026) |
| 4 | Dark mode | P1; tunda sampai v1 stabil |
| 5 | CoT di UI | Tidak ditampilkan di v1; simpan di source |
| 6 | Peta choropleth | Tidak ada di v1 |
| 7 | Login/proteksi | Tidak ada di aplikasi; gunakan proteksi hosting jika perlu |
| 8 | Ekspor CSV/PNG | Wajib; dua jenis CSV (core & ulasan) |
| 9 | Pindahkan CSV ke `data/raw/` | Ya; isi tidak berubah |
| 10 | Nama brand/logo | Gunakan teks “UMKM Analytics” sampai ada brand final |
| 11 | Pembaruan data | Manual; tidak ada auto-refresh |
| 12 | Interpretasi rating | Selalu tampilkan late rate sebagai konteks |

---

## 19. Lampiran

### 19.1 Daftar 38 provinsi

Aceh; Bali; Banten; Bengkulu; DI Yogyakarta; DKI Jakarta; Gorontalo; Jambi; Jawa Barat; Jawa Tengah; Jawa Timur; Kalimantan Barat; Kalimantan Selatan; Kalimantan Tengah; Kalimantan Timur; Kalimantan Utara; Kep. Bangka Belitung; Kepulauan Riau; Lampung; Maluku; Maluku Utara; Nusa Tenggara Barat; Nusa Tenggara Timur; Papua; Papua Barat; Papua Barat Daya; Papua Pegunungan; Papua Selatan; Papua Tengah; Riau; Sulawesi Barat; Sulawesi Selatan; Sulawesi Tengah; Sulawesi Tenggara; Sulawesi Utara; Sumatera Barat; Sumatera Selatan; Sumatera Utara.

### 19.2 Pemetaan pembayaran ke family

| Label asli | Family tampilan |
|---|---|
| ShopeePay / GoPay / OVO / DANA | E-Wallet |
| QRIS Bank / E-Wallet | QRIS |
| Paylater / Cicilan Digital | Paylater |
| Virtual Account Bank | Virtual Account |
| Cash on Delivery / COD | COD |

Label asli tetap ditampilkan di tabel/detail. Family hanya untuk agregasi chart.

### 19.3 Glossary

- **Bruto:** nilai transaksi sebelum voucher dan subsidi ongkir.
- **Netto:** bruto − voucher + ongkir − subsidi; termasuk ongkir bersih.
- **Beban diskon agregat:** (voucher + subsidi) / bruto; weighted.
- **Rasio efektivitas diskon:** field per transaksi, capped 1,5; proxy beban.
- **Repeat order:** flag transaksi “Ya”; bukan retensi kohort.
- **Churn:** kategori risiko dari dataset; bukan prediksi.
- **3T:** “Wilayah Tertinggal / 3T”; field dataset.
- **Parsial:** bulan/tanggal yang tidak tercakup penuh dalam data/filter.
- **Posterior confidence:** metadata keyakinan dari dataset; bukan KPI bisnis.
- **Topic mention:** frekuensi penyebutan kata kunci; bukan sentimen.

### 19.4 Checklist review PRD

- [ ] Tujuan dan non-goals disetujui.
- [ ] Definisi tujuh halaman disetujui.
- [ ] Global filter dan default tanggal disetujui.
- [ ] Rumus metrik disetujui, terutama netto dan beban diskon.
- [ ] Keputusan churn/loyalitas/sensitivitas memakai field dataset disetujui.
- [ ] Keputusan tanpa peta dan tanpa sentimen disetujui.
- [ ] Rencana ETL dan pemisahan payload disetujui.
- [ ] Target deploy dan kebutuhan proteksi disetujui.
- [ ] Paket warna/UI disetujui.
- [ ] Budget performa dan acceptance criteria disetujui.

---

## 20. Addendum Implementasi v1 (Final)

Brief implementasi terbaru menggantikan sebagian keputusan awal dokumen ini. Bagian lain—terutama §9 (definisi metrik), larangan metrik, aturan data, dan copywriting—tetap berlaku.

### 20.1 Route dan halaman final

| Route | Halaman |
| --- | --- |
| `/overview` | Ringkasan eksekutif |
| `/consumer-behavior` | Perilaku konsumen dan demografi |
| `/product-platform` | Produk, platform, dan pembayaran |
| `/spending-promotion` | Belanja, diskon, dan sensitivitas ongkir |
| `/geographic-logistics` | Geografi dan logistik |
| `/loyalty-churn` | Loyalitas dan churn |
| `/data-explorer` | Penelusuran dan ekspor transaksi |

Pemetaan ini menggantikan §7.1 dan §10. Halaman ulasan terpisah tidak dibangun; seluruh field ulasan dan CoT tetap tidak dikirim ke browser.

### 20.2 Perubahan ruang lingkup

- Choropleth 38 provinsi dan arus penjual → pembeli **masuk scope** untuk halaman geografi, menggantikan non-goal peta pada §2.3 dan §10.5. Implementasi memakai Leaflet dengan GeoJSON lokal; arus adalah pasangan provinsi, bukan jarak.
- Filter global mencakup repeat order dan kategori risiko churn sesuai brief terbaru.
- Pipeline final memvalidasi CSV sumber saat build, lalu memproyeksikan 24 kolom ke `public/data/umkm-transactions.csv`. Browser memuat CSV tersebut sekali dengan PapaParse dan menyimpannya di cache modul. Format payload ini menggantikan rencana array-of-arrays pada §4.5, tanpa memperluas field yang diizinkan.
- Kolom `teks_ulasan_konsumen`, `panjang_karakter_ulasan`, `jumlah_kata_ulasan`, `penalaran_konsumen_cot`, dan `posterior_confidence` tidak pernah masuk payload, UI, atau ekspor.

### 20.3 Status quality gate

TypeScript, ESLint, 46 unit test, dan production static export diverifikasi. Tujuh route diuji pada viewport 1440, 1024, 768, dan 390 tanpa horizontal overflow, termasuk filter global, persistensi filter antahalaman, reset, drawer transaksi, pencarian, tabel alternatif chart, unduhan PNG, choropleth 38 provinsi, dan klik provinsi untuk memfilter.

Audit axe-core (WCAG 2.1 A/AA) pada ketujuh route menghasilkan **0 violation**. Kontras teks kecil, label sidebar, breadcrumb, catatan chart, dan badge semantik disesuaikan agar memenuhi rasio 4.5:1; warna badge memakai varian lebih gelap (`success #047857`, `warning #B45309`, `danger #BE123C`) di atas latar lembutnya.

Pemindaian konsol (error, warning, dan respons HTTP >= 400) pada ketujuh route di mode dev maupun static export menghasilkan **0 pesan**. Ikon aplikasi ditambahkan di `src/app/icon.svg` untuk menghilangkan permintaan `/favicon.ico` yang gagal. `npm run build` menghapus cache `.next` lebih dulu agar build tidak memakai artefak basi; konflik cache akibat menjalankan dev dan build bersamaan didokumentasikan di README.

---

**Akhir dokumen.**
