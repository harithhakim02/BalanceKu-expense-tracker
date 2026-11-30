# BalanceKu

## Live Demo

Coba aplikasi BalanceKu melalui tautan berikut:

[**Buka BalanceKu**](https://balanceku.vercel.app)


BalanceKu adalah aplikasi pencatat keuangan pribadi yang saya buat untuk membantu mengatur pemasukan, pengeluaran, dan anggaran bulanan dalam satu tempat. Saya mengembangkan aplikasi ini menggunakan React, Vite, Tailwind CSS 4, dan Supabase.

## Fitur

- Daftar dan masuk menggunakan email dan kata sandi.
- Dashboard untuk melihat ringkasan saldo, pemasukan, dan pengeluaran.
- Mencatat serta mengelola transaksi.
- Mengatur kategori pemasukan dan pengeluaran.
- Membuat anggaran bulanan dan memantau penggunaannya.
- Melihat grafik dan riwayat keuangan.
- Mengekspor laporan ke format CSV dan PDF.
- Mengganti tampilan terang, gelap, atau mengikuti pengaturan perangkat.
- Tampilan responsif untuk desktop, tablet, dan ponsel.
- Data tersimpan di Supabase dan dapat diakses kembali setelah masuk dari perangkat lain.

## Teknologi yang digunakan

- React
- Vite
- Tailwind CSS 4
- Supabase (Authentication dan Database)
- React Router
- Recharts
- Lucide React

## Menjalankan project di komputer

Pastikan Node.js dan npm sudah terpasang. Setelah itu, buka folder project melalui terminal dan jalankan:

```bash
npm install
```

Buat file `.env.local` di folder utama project, lalu isi dengan kredensial Supabase milik project Anda:

```env
VITE_SUPABASE_URL=https://PROJECT_ID_ANDA.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUPABASE_PUBLISHABLE_KEY_ANDA
```

Nilai tersebut bisa ditemukan di pengaturan project Supabase. Gunakan publishable key untuk aplikasi frontend. Jangan memasukkan `service_role key` atau secret key ke dalam file yang dikirim ke browser maupun repository publik.

Selanjutnya, buka **SQL Editor** di Supabase dan jalankan isi file `supabase/schema.sql` untuk menyiapkan tabel yang dibutuhkan aplikasi.

Jika database yang digunakan sudah dibuat sebelum dukungan mata uang transaksi dan anggaran ditambahkan, jalankan juga file `supabase/currency-migration.sql`.

Setelah konfigurasi selesai, jalankan aplikasi dalam mode pengembangan:

```bash
npm run dev
```

Vite akan menampilkan alamat lokal yang bisa dibuka melalui browser.

## Build untuk deployment

Untuk membuat versi production, jalankan:

```bash
npm run build
```

Hasil build akan tersimpan di folder `dist`. Untuk melihat hasil build secara lokal, jalankan:

```bash
npm run preview
```

## Deployment ke Vercel

1. Push project ke repository GitHub.
2. Import repository tersebut melalui Vercel.
3. Gunakan pengaturan build berikut:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` pada bagian **Environment Variables** di Vercel.
5. Pastikan alamat website yang sudah di-deploy ditambahkan ke **Supabase → Authentication → URL Configuration**. Atur juga URL redirect yang digunakan saat proses autentikasi.
6. Deploy project.

File `vercel.json` sudah disertakan agar route aplikasi tetap bisa dibuka saat halaman di-refresh secara langsung, misalnya `/transactions` atau `/settings`.
