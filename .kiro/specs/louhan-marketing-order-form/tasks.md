# Implementation Plan: Louhan Marketing Order Form

## Overview

Implementasi single-file `index.html` dengan Tailwind CSS CDN dan Vanilla JavaScript. Urutan pengerjaan mengikuti alur logis: struktur HTML → styling → Calculator → Validator → Submitter/Loader/Notifier → testing.

## Tasks

- [x] 1. Buat struktur HTML dasar dan konfigurasi
  - Buat file `index.html` dengan meta tags (charset, viewport), title "Louhan Marketing", dan Tailwind CSS CDN script
  - Tambahkan variabel `APPS_SCRIPT_URL` di bagian atas blok `<script>`
  - _Requirements: 8.1, 8.2, 1.5, 5.4_

- [x] 2. Implementasi markup form dan styling
  - [x] 2.1 Buat layout card form responsif
    - Buat card container dengan shadow, rounded corners, dominasi warna biru dan putih
    - Pastikan layout responsif untuk mobile, tablet, dan desktop menggunakan Tailwind utility classes
    - Tampilkan judul "Louhan Marketing" yang terlihat jelas
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_
  - [x] 2.2 Tambahkan semua field input form
    - Tambahkan field: `nama-pembeli`, `nomor-telepon`, `alamat`, `metode-pengiriman` (select dengan opsi "Diambil" dan "Dikirim"), `jenis-louhan`, `ukuran`, `jumlah` (type number), `harga-satuan` (type number)
    - Tambahkan field `total-harga` dengan atribut `readonly`
    - Tambahkan tombol submit dan area notifikasi
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 3.3_

- [x] 3. Implementasi Calculator
  - [x] 3.1 Implementasi fungsi `formatRupiah` dan `calculateTotal`
    - Tulis `formatRupiah(number)` yang mengembalikan string format "Rp X.XXX.XXX" menggunakan locale `id-ID`
    - Tulis `calculateTotal()` yang membaca `#jumlah` dan `#harga-satuan`, menghitung perkalian, dan memperbarui `#total-harga`
    - Daftarkan event listener `input` pada `#jumlah` dan `#harga-satuan`
    - _Requirements: 3.1, 3.2, 3.4_
  - [ ]* 3.2 Tulis property test untuk Calculator (Property 1)
    - **Property 1: Perhitungan total selalu benar**
    - Gunakan `fc.integer({min:0})` untuk `jumlah` dan `harga-satuan`, verifikasi hasil = perkalian keduanya
    - Verifikasi input kosong/non-angka menghasilkan 0
    - **Validates: Requirements 3.1, 3.4**
    - `// Feature: louhan-marketing-order-form, Property 1: Perhitungan total selalu benar`
  - [ ]* 3.3 Tulis property test untuk formatRupiah (Property 2)
    - **Property 2: Format Rupiah selalu mengandung "Rp" dan angka yang benar**
    - Gunakan `fc.integer({min:0})`, verifikasi output diawali "Rp" dan mengandung representasi numerik benar
    - **Validates: Requirements 3.2**
    - `// Feature: louhan-marketing-order-form, Property 2: Format Rupiah selalu benar`

- [x] 4. Implementasi Validator
  - [x] 4.1 Implementasi fungsi `validateForm`
    - Tulis `validateForm()` yang memeriksa semua field wajib tidak kosong (trim)
    - Validasi `#nomor-telepon` hanya digit (`/^\d+$/`)
    - Validasi `#jumlah` dan `#harga-satuan` adalah angka positif (> 0)
    - Tampilkan pesan error spesifik per field yang gagal; sembunyikan error untuk field yang valid
    - Kembalikan `true` jika semua valid, `false` jika ada yang gagal
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  - [ ]* 4.2 Tulis property test untuk Validator — field kosong (Property 3)
    - **Property 3: Validasi mencegah pengiriman dan menampilkan error per field**
    - Gunakan `fc.record(...)` dengan satu atau lebih field wajib dikosongkan, verifikasi `validateForm()` = false dan pesan error terlihat
    - **Validates: Requirements 4.1, 4.5, 4.6**
    - `// Feature: louhan-marketing-order-form, Property 3: Validasi mencegah pengiriman`
  - [ ]* 4.3 Tulis property test untuk validasi nomor telepon (Property 4)
    - **Property 4: Validasi nomor telepon menolak semua string non-digit**
    - String dengan non-digit → validasi gagal; string hanya digit (tidak kosong) → validasi lolos
    - **Validates: Requirements 4.2**
    - `// Feature: louhan-marketing-order-form, Property 4: Validasi nomor telepon`

- [x] 5. Checkpoint — Pastikan Calculator dan Validator berfungsi
  - Pastikan semua tests pass, tanyakan kepada user jika ada pertanyaan.

- [x] 6. Implementasi Loader, Submitter, dan Notifier
  - [x] 6.1 Implementasi fungsi `setLoading`
    - Tulis `setLoading(isLoading)` yang men-disable tombol submit dan menampilkan spinner text saat `true`, serta mengaktifkan kembali tombol dan mengembalikan text asli saat `false`
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 6.2 Implementasi fungsi `showNotification`
    - Tulis `showNotification(type, message)` yang menampilkan notifikasi sukses (biru/hijau) atau error (merah muda) dengan desain konsisten tema biru-putih
    - Tambahkan auto-hide setelah 5 detik
    - _Requirements: 7.1, 7.2, 7.4_
  - [x] 6.3 Implementasi fungsi `buildPayload` dan `submitForm`
    - Tulis `buildPayload()` yang mengumpulkan semua field form + timestamp ISO 8601 menjadi objek JSON sesuai data model
    - Tulis `submitForm(event)` async: `preventDefault` → `validateForm` → `setLoading(true)` → `fetch POST` → `showNotification` → `resetForm` (jika sukses) → `setLoading(false)` di `finally`
    - Daftarkan event listener `submit` pada form
    - _Requirements: 5.1, 5.2, 5.4, 7.3_
  - [ ]* 6.4 Tulis property test untuk buildPayload (Property 5)
    - **Property 5: Payload pengiriman selalu lengkap dan benar**
    - Gunakan `fc.record(...)` data form valid, verifikasi semua field ada dan `total = jumlah × hargaSatuan`
    - **Validates: Requirements 5.1, 5.2**
    - `// Feature: louhan-marketing-order-form, Property 5: Payload selalu lengkap`
  - [ ]* 6.5 Tulis property test untuk Loader state (Property 6)
    - **Property 6: Loader state adalah round-trip selama pengiriman**
    - Mock fetch lambat, verifikasi tombol disabled saat fetch berlangsung dan enabled setelah selesai (sukses maupun gagal)
    - **Validates: Requirements 6.1, 6.2, 6.3**
    - `// Feature: louhan-marketing-order-form, Property 6: Loader state round-trip`
  - [ ]* 6.6 Tulis property test untuk Notifier (Property 7)
    - **Property 7: Notifikasi ditampilkan sesuai hasil pengiriman**
    - Mock fetch sukses → verifikasi pesan sukses; mock fetch gagal → verifikasi pesan error
    - **Validates: Requirements 7.1, 7.2**
    - `// Feature: louhan-marketing-order-form, Property 7: Notifikasi sesuai hasil`
  - [ ]* 6.7 Tulis property test untuk reset form (Property 8)
    - **Property 8: Form direset setelah pengiriman berhasil**
    - Isi field form dengan data acak → submit sukses → verifikasi semua field kembali ke nilai kosong/default
    - **Validates: Requirements 7.3**
    - `// Feature: louhan-marketing-order-form, Property 8: Form direset setelah sukses`

- [x] 7. Implementasi Google Apps Script (GAS)
  - [x] 7.1 Buat file `gas/Code.gs` dengan fungsi `doPost`
    - Implementasi `doPost(e)` yang mem-parse JSON, mengambil sheet aktif, dan memanggil `appendRow` dengan urutan kolom: No, Timestamp, Nama Pembeli, Nomor Telepon, Alamat, Diambil/Dikirim, Jenis Louhan, Ukuran, Jumlah, Harga Satuan, Total
    - Kembalikan response JSON `{ status: "success" }` dengan MIME type JSON
    - _Requirements: 5.3_

- [x] 8. Checkpoint Final — Pastikan semua tests pass
  - Pastikan semua tests pass dan seluruh alur (isi form → submit → notifikasi → reset) berfungsi dengan benar. Tanyakan kepada user jika ada pertanyaan.

## Notes

- Tasks bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Testing menggunakan Vitest + jsdom + fast-check; fungsi JS perlu dapat diakses/di-export untuk pengujian
- Setiap property test harus diberi tag komentar: `// Feature: louhan-marketing-order-form, Property N: ...`
- `APPS_SCRIPT_URL` harus diisi dengan URL GAS yang sudah di-deploy sebelum form dapat mengirim data
