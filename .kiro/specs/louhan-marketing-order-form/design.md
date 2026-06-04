# Design Document: Louhan Marketing Order Form

## Overview

Louhan Marketing Order Form adalah aplikasi web single-file (HTML) yang memungkinkan pelanggan mengisi data pesanan ikan Louhan dan mengirimkannya ke Google Spreadsheet melalui Google Apps Script (GAS). Seluruh logika — markup, styling, dan JavaScript — dikemas dalam satu file `index.html` tanpa proses build.

Alur utama aplikasi:
1. Buyer membuka halaman dan mengisi form pesanan
2. Total harga dihitung otomatis saat field `jumlah` atau `harga-satuan` berubah
3. Saat submit, Validator memeriksa semua field wajib
4. Jika valid, data dikirim via `fetch` POST ke GAS_Endpoint
5. Loader ditampilkan selama pengiriman; Notifier menampilkan hasil akhir
6. Jika berhasil, form direset ke nilai awal

```mermaid
flowchart TD
    A[Buyer membuka halaman] --> B[Isi form]
    B --> C{Klik Submit}
    C --> D[Validator memeriksa field]
    D -->|Gagal| E[Tampilkan pesan error per field]
    E --> B
    D -->|Lolos| F[Tampilkan Loader, disable tombol]
    F --> G[fetch POST ke GAS_Endpoint]
    G -->|Sukses| H[Notifier: pesan sukses]
    G -->|Gagal/Error| I[Notifier: pesan error]
    H --> J[Reset form]
    I --> K[Aktifkan kembali tombol]
    J --> K
```

---

## Architecture

Karena ini adalah single-file HTML, tidak ada pemisahan file fisik. Arsitektur dibagi secara logis dalam satu file:

```
index.html
├── <head>
│   ├── Meta tags (viewport, charset)
│   ├── Title: "Louhan Marketing"
│   └── Tailwind CSS CDN <script>
├── <body>
│   └── Markup form (card, fields, tombol submit)
└── <script>
    ├── Config       — APPS_SCRIPT_URL
    ├── Calculator   — perhitungan total otomatis
    ├── Validator    — validasi semua field
    ├── Submitter    — fetch POST ke GAS_Endpoint
    ├── Loader       — toggle state tombol & spinner
    └── Notifier     — tampilkan pesan sukses/error
```

Tidak ada framework JavaScript. Semua interaksi menggunakan Vanilla JS dengan DOM API standar.

```mermaid
graph LR
    subgraph Browser
        HTML[Markup / Form]
        CSS[Tailwind CDN]
        JS[Vanilla JS]
        HTML --> JS
        CSS --> HTML
    end
    JS -->|fetch POST JSON| GAS[Google Apps Script]
    GAS -->|appendRow| Sheet[Google Spreadsheet]
```

---

## Components and Interfaces

### 1. Config

```js
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/.../exec";
```

Satu-satunya variabel yang perlu diubah saat deployment. Ditempatkan di baris paling atas blok `<script>`.

---

### 2. Calculator

Mendengarkan event `input` pada field `#jumlah` dan `#harga-satuan`, lalu memperbarui `#total-harga`.

```
calculateTotal() → void
  jumlah    = parseInt(#jumlah.value) || 0
  harga     = parseInt(#harga-satuan.value) || 0
  total     = jumlah × harga
  #total-harga.value = formatRupiah(total)

formatRupiah(number) → string
  → "Rp 1.500.000"  (format locale id-ID)
```

---

### 3. Validator

Dipanggil saat form di-submit. Mengembalikan `true` jika semua valid, `false` jika ada yang gagal.

```
validateForm() → boolean
  - Semua field wajib tidak boleh kosong (trim)
  - #nomor-telepon hanya boleh digit (/^\d+$/)
  - #jumlah harus angka positif (> 0)
  - #harga-satuan harus angka positif (> 0)
  - Tampilkan pesan error per field yang gagal
  - Sembunyikan pesan error untuk field yang valid
```

Field wajib: `nama-pembeli`, `nomor-telepon`, `alamat`, `metode-pengiriman`, `jenis-louhan`, `ukuran`, `jumlah`, `harga-satuan`.

---

### 4. Loader

Mengontrol state tombol submit selama proses pengiriman.

```
setLoading(isLoading: boolean) → void
  isLoading = true  → disable tombol, tampilkan spinner text
  isLoading = false → enable tombol, kembalikan text asli
```

---

### 5. Submitter

Mengumpulkan data form, memanggil Loader, mengirim ke GAS_Endpoint, lalu memanggil Notifier.

```
submitForm(event) → async void
  event.preventDefault()
  if (!validateForm()) return
  setLoading(true)
  payload = buildPayload()   // kumpulkan semua field + timestamp
  try:
    response = await fetch(APPS_SCRIPT_URL, { method: "POST", body: JSON.stringify(payload) })
    if response.ok → showNotification("success", ...)
                     resetForm()
    else           → showNotification("error", ...)
  catch (networkError):
    showNotification("error", ...)
  finally:
    setLoading(false)
```

---

### 6. Notifier

Menampilkan notifikasi di atas atau di bawah form.

```
showNotification(type: "success" | "error", message: string) → void
  type = "success" → background hijau/biru, ikon centang
  type = "error"   → background merah muda, ikon silang
  Auto-hide setelah 5 detik atau saat form di-submit ulang
```

---

## Data Models

### Payload JSON (dikirim ke GAS_Endpoint)

```json
{
  "timestamp": "2025-01-15T10:30:00.000Z",
  "namaPembeli": "Budi Santoso",
  "nomorTelepon": "081234567890",
  "alamat": "Jl. Merdeka No. 1, Jakarta",
  "metodePengiriman": "Dikirim",
  "jenisLouhan": "Cencu",
  "ukuran": "15 cm",
  "jumlah": 2,
  "hargaSatuan": 500000,
  "total": 1000000
}
```

### Kolom Google Spreadsheet

| No | Timestamp | Nama Pembeli | Nomor Telepon | Alamat | Diambil/Dikirim | Jenis Louhan | Ukuran | Jumlah | Harga Satuan | Total |
|----|-----------|--------------|---------------|--------|-----------------|--------------|--------|--------|--------------|-------|
| Auto | ISO 8601 | String | String digit | String | "Diambil"/"Dikirim" | String | String | Integer | Integer | Integer |

Kolom "No" di-generate otomatis oleh GAS menggunakan `getLastRow()`.

### Google Apps Script (GAS) — Referensi Implementasi

```js
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const no = sheet.getLastRow(); // baris header = 1, jadi no = lastRow
  sheet.appendRow([
    no, data.timestamp, data.namaPembeli, data.nomorTelepon,
    data.alamat, data.metodePengiriman, data.jenisLouhan,
    data.ukuran, data.jumlah, data.hargaSatuan, data.total
  ]);
  return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Perhitungan total selalu benar

*For any* pasangan nilai `jumlah` (integer ≥ 0) dan `harga-satuan` (integer ≥ 0), hasil `calculateTotal()` harus sama dengan `jumlah × harga-satuan`. Jika salah satu atau keduanya kosong, nol, atau bukan angka valid, hasilnya harus 0.

**Validates: Requirements 3.1, 3.4**

---

### Property 2: Format Rupiah selalu mengandung "Rp" dan angka yang benar

*For any* angka integer non-negatif, `formatRupiah(n)` harus mengembalikan string yang diawali "Rp" dan mengandung representasi numerik yang benar dalam format locale id-ID (pemisah ribuan titik).

**Validates: Requirements 3.2**

---

### Property 3: Validasi mencegah pengiriman dan menampilkan error per field

*For any* state form di mana satu atau lebih field wajib kosong, atau `nomor-telepon` mengandung non-digit, atau `jumlah`/`harga-satuan` bukan angka positif — maka `validateForm()` harus mengembalikan `false`, fetch tidak boleh dipanggil, dan setiap field yang tidak valid harus memiliki pesan error yang terlihat.

**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

---

### Property 4: Validasi nomor telepon menolak semua string non-digit

*For any* string yang mengandung setidaknya satu karakter bukan digit (0-9), validasi field `nomor-telepon` harus gagal. *For any* string yang hanya terdiri dari digit, validasi harus lolos (asalkan tidak kosong).

**Validates: Requirements 4.2**

---

### Property 5: Payload pengiriman selalu lengkap dan benar

*For any* data form yang valid, `buildPayload()` harus menghasilkan objek JSON yang mengandung semua field yang diperlukan: `timestamp`, `namaPembeli`, `nomorTelepon`, `alamat`, `metodePengiriman`, `jenisLouhan`, `ukuran`, `jumlah`, `hargaSatuan`, dan `total`. Nilai `total` harus sama dengan `jumlah × hargaSatuan`.

**Validates: Requirements 5.1, 5.2**

---

### Property 6: Loader state adalah round-trip selama pengiriman

*For any* pengiriman form yang valid, tombol submit harus dalam state disabled/loading selama fetch berlangsung, dan kembali ke state enabled/normal setelah fetch selesai — baik sukses maupun gagal.

**Validates: Requirements 6.1, 6.2, 6.3**

---

### Property 7: Notifikasi ditampilkan sesuai hasil pengiriman

*For any* respons dari GAS_Endpoint: jika sukses maka Notifier menampilkan pesan sukses; jika error (HTTP error atau network failure) maka Notifier menampilkan pesan error. Tidak ada kasus di mana pengiriman selesai tanpa notifikasi apapun.

**Validates: Requirements 7.1, 7.2**

---

### Property 8: Form direset setelah pengiriman berhasil

*For any* data form yang diisi kemudian berhasil dikirim, semua field form harus kembali ke nilai kosong/default setelah pengiriman sukses.

**Validates: Requirements 7.3**

---

## Error Handling

| Skenario | Penanganan |
|----------|-----------|
| Field wajib kosong | Validator menampilkan pesan error di bawah field, pengiriman dicegah |
| `nomor-telepon` mengandung non-digit | Pesan error spesifik: "Nomor telepon harus berupa angka" |
| `jumlah` atau `harga-satuan` ≤ 0 | Pesan error spesifik: "Harus berupa angka positif" |
| Network error (fetch gagal) | Notifier menampilkan pesan error jaringan, tombol diaktifkan kembali |
| GAS_Endpoint mengembalikan HTTP error | Notifier menampilkan pesan error server, tombol diaktifkan kembali |
| GAS_Endpoint tidak dapat dijangkau | Ditangkap oleh `catch` pada `try/catch` di Submitter |
| Input `jumlah`/`harga-satuan` bukan angka | Calculator memperlakukan sebagai 0, total ditampilkan Rp 0 |

Semua error ditangani di level Submitter dengan `try/catch` dan blok `finally` untuk memastikan Loader selalu dimatikan.

---

## Testing Strategy

### Pendekatan Dual Testing

Pengujian menggunakan dua pendekatan yang saling melengkapi:

1. **Unit tests** — memverifikasi contoh spesifik, edge case, dan kondisi error
2. **Property-based tests** — memverifikasi properti universal di berbagai input yang di-generate secara acak

### Library

- **Property-based testing**: [fast-check](https://github.com/dubzzz/fast-check) (JavaScript)
- **Test runner**: [Vitest](https://vitest.dev/) atau Jest
- Minimum **100 iterasi** per property test

### Unit Tests (Contoh Spesifik)

- Semua field DOM yang diperlukan ada (id: `nama-pembeli`, `nomor-telepon`, `alamat`, `metode-pengiriman`, `jenis-louhan`, `ukuran`, `jumlah`, `harga-satuan`, `total-harga`)
- Field `total-harga` memiliki atribut `readonly`
- Select `metode-pengiriman` memiliki opsi "Diambil" dan "Dikirim"
- Halaman mengandung teks "Louhan Marketing"
- Variabel `APPS_SCRIPT_URL` terdefinisi di script
- File output adalah satu file HTML tunggal
- HTML mengandung CDN link Tailwind CSS

### Property-Based Tests

Setiap property test harus diberi tag komentar dengan format:
`// Feature: louhan-marketing-order-form, Property {N}: {deskripsi singkat}`

| Property | Test | Tag |
|----------|------|-----|
| Property 1 | `fc.integer({min:0}) × fc.integer({min:0})` → verifikasi `calculateTotal()` = perkalian | `Property 1: Perhitungan total selalu benar` |
| Property 2 | `fc.integer({min:0})` → verifikasi `formatRupiah()` mengandung "Rp" dan angka benar | `Property 2: Format Rupiah selalu benar` |
| Property 3 | `fc.record(...)` dengan satu field kosong → verifikasi `validateForm()` = false, fetch tidak dipanggil | `Property 3: Validasi mencegah pengiriman` |
| Property 4 | `fc.string()` dengan non-digit → validasi gagal; string digit saja → validasi lolos | `Property 4: Validasi nomor telepon` |
| Property 5 | `fc.record(...)` data form valid → verifikasi `buildPayload()` mengandung semua field + total benar | `Property 5: Payload selalu lengkap` |
| Property 6 | Mock fetch lambat → verifikasi tombol disabled saat kirim, enabled setelah selesai | `Property 6: Loader state round-trip` |
| Property 7 | Mock fetch sukses/gagal → verifikasi notifikasi yang sesuai ditampilkan | `Property 7: Notifikasi sesuai hasil` |
| Property 8 | Isi form acak → submit sukses → verifikasi semua field kosong | `Property 8: Form direset setelah sukses` |

### Catatan Implementasi

- Karena ini adalah single-file HTML, unit test perlu menggunakan jsdom (via Vitest/Jest) untuk mensimulasikan DOM
- Fungsi-fungsi seperti `calculateTotal`, `validateForm`, `buildPayload`, `formatRupiah` harus dapat di-export atau diakses untuk pengujian
- Disarankan mengekstrak fungsi-fungsi tersebut ke dalam objek atau modul yang dapat diuji secara terpisah
- Mock `fetch` menggunakan `vi.fn()` (Vitest) atau `jest.fn()` untuk mengisolasi pengujian dari jaringan
