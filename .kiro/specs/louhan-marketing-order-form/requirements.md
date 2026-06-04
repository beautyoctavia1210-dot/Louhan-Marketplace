# Requirements Document

## Introduction

Louhan Marketing Order Form adalah sebuah halaman web satu file (single-page) yang berfungsi sebagai sistem pengumpulan data pesanan ikan Louhan. Form ini memungkinkan pelanggan mengisi data pembelian, menghitung total harga secara otomatis, dan mengirimkan data ke Google Spreadsheet melalui Google Apps Script endpoint. Desain mengutamakan tampilan minimalis, modern, dan responsif dengan dominasi warna biru dan putih.

## Glossary

- **Order_Form**: Halaman HTML utama yang berisi form pemesanan Louhan Marketing
- **Buyer**: Pelanggan yang mengisi dan mengirimkan form pesanan
- **GAS_Endpoint**: URL Google Apps Script yang menerima data POST JSON dan menyimpannya ke Google Spreadsheet
- **Spreadsheet**: Google Spreadsheet yang menjadi tujuan penyimpanan data pesanan
- **Total_Price**: Hasil perhitungan otomatis dari Jumlah × Harga Satuan
- **Validator**: Komponen JavaScript yang memvalidasi input sebelum pengiriman
- **Notifier**: Komponen yang menampilkan pesan sukses atau error kepada Buyer
- **Loader**: Indikator visual yang ditampilkan selama proses pengiriman data berlangsung

## Requirements

### Requirement 1: Tampilan dan Desain Form

**User Story:** Sebagai Buyer, saya ingin melihat form yang modern dan mudah digunakan, sehingga saya dapat mengisi pesanan dengan nyaman di perangkat apapun.

#### Acceptance Criteria

1. THE Order_Form SHALL menampilkan layout responsif yang dapat diakses pada perangkat mobile, tablet, dan desktop.
2. THE Order_Form SHALL menggunakan Tailwind CSS via CDN sebagai framework styling utama.
3. THE Order_Form SHALL menampilkan card form dengan shadow dan sudut membulat (rounded corners) sebagai kontainer utama.
4. THE Order_Form SHALL menggunakan dominasi warna biru dan putih pada seluruh elemen antarmuka.
5. THE Order_Form SHALL menampilkan nama "Louhan Marketing" sebagai judul halaman yang terlihat jelas.

---

### Requirement 2: Field Input Form

**User Story:** Sebagai Buyer, saya ingin mengisi semua informasi pesanan dalam satu form, sehingga proses pemesanan dapat diselesaikan dengan cepat.

#### Acceptance Criteria

1. THE Order_Form SHALL menyediakan field input dengan id `nama-pembeli` untuk nama lengkap Buyer.
2. THE Order_Form SHALL menyediakan field input dengan id `nomor-telepon` untuk nomor telepon Buyer.
3. THE Order_Form SHALL menyediakan field input dengan id `alamat` untuk alamat pengiriman atau pengambilan Buyer.
4. THE Order_Form SHALL menyediakan field select dengan id `metode-pengiriman` berisi pilihan "Diambil" dan "Dikirim".
5. THE Order_Form SHALL menyediakan field input dengan id `jenis-louhan` untuk jenis ikan Louhan yang dipesan.
6. THE Order_Form SHALL menyediakan field input dengan id `ukuran` untuk ukuran ikan Louhan yang dipesan.
7. THE Order_Form SHALL menyediakan field input dengan id `jumlah` bertipe angka untuk jumlah ikan yang dipesan.
8. THE Order_Form SHALL menyediakan field input dengan id `harga-satuan` bertipe angka untuk harga per ekor ikan.

---

### Requirement 3: Perhitungan Total Otomatis

**User Story:** Sebagai Buyer, saya ingin melihat total harga yang dihitung secara otomatis, sehingga saya tidak perlu menghitung manual.

#### Acceptance Criteria

1. WHEN nilai pada field `jumlah` atau `harga-satuan` berubah, THE Order_Form SHALL menghitung ulang Total_Price secara otomatis.
2. THE Order_Form SHALL menampilkan Total_Price dengan format mata uang Rupiah (Rp) yang mudah dibaca.
3. THE Order_Form SHALL menampilkan field total dengan id `total-harga` yang bersifat read-only.
4. WHEN nilai `jumlah` atau `harga-satuan` kosong atau bukan angka valid, THE Order_Form SHALL menampilkan nilai total sebagai Rp 0.

---

### Requirement 4: Validasi Input

**User Story:** Sebagai Buyer, saya ingin mendapatkan pesan yang jelas ketika ada field yang belum diisi, sehingga saya dapat melengkapi data sebelum mengirim.

#### Acceptance Criteria

1. WHEN Buyer menekan tombol submit, THE Validator SHALL memeriksa bahwa semua field wajib tidak kosong.
2. WHEN field `nomor-telepon` berisi karakter selain angka, THE Validator SHALL menampilkan pesan error bahwa nomor telepon harus berupa angka.
3. WHEN field `jumlah` berisi nilai bukan angka positif, THE Validator SHALL menampilkan pesan error bahwa jumlah harus berupa angka positif.
4. WHEN field `harga-satuan` berisi nilai bukan angka positif, THE Validator SHALL menampilkan pesan error bahwa harga satuan harus berupa angka positif.
5. IF validasi gagal, THEN THE Validator SHALL mencegah pengiriman data ke GAS_Endpoint.
6. IF validasi gagal, THEN THE Validator SHALL menampilkan pesan error yang spesifik untuk setiap field yang tidak valid.

---

### Requirement 5: Pengiriman Data ke Google Spreadsheet

**User Story:** Sebagai admin Louhan Marketing, saya ingin data pesanan tersimpan otomatis ke Google Spreadsheet, sehingga saya dapat memantau pesanan masuk secara real-time.

#### Acceptance Criteria

1. WHEN Buyer menekan tombol submit dan semua validasi lolos, THE Order_Form SHALL mengirimkan data ke GAS_Endpoint menggunakan fetch API dengan metode POST dan body berformat JSON.
2. THE Order_Form SHALL mengirimkan data dengan kolom: Timestamp, Nama Pembeli, Nomor Telepon, Alamat, Diambil/Dikirim, Jenis Louhan, Ukuran, Jumlah, Harga Satuan, dan Total.
3. THE Spreadsheet SHALL menyimpan data dengan urutan kolom: No | Timestamp | Nama Pembeli | Nomor Telepon | Alamat | Diambil/Dikirim | Jenis Louhan | Ukuran | Jumlah | Harga Satuan | Total.
4. THE Order_Form SHALL menyediakan variabel konfigurasi `APPS_SCRIPT_URL` di bagian atas script yang mudah diubah tanpa menyentuh logika lain.

---

### Requirement 6: Indikator Loading

**User Story:** Sebagai Buyer, saya ingin melihat indikator bahwa data sedang dikirim, sehingga saya tahu sistem sedang memproses pesanan saya.

#### Acceptance Criteria

1. WHEN proses pengiriman data ke GAS_Endpoint dimulai, THE Loader SHALL menampilkan indikator loading pada tombol submit.
2. WHILE data sedang dikirim ke GAS_Endpoint, THE Order_Form SHALL menonaktifkan tombol submit untuk mencegah pengiriman ganda.
3. WHEN proses pengiriman selesai (berhasil atau gagal), THE Loader SHALL menyembunyikan indikator loading dan mengaktifkan kembali tombol submit.

---

### Requirement 7: Notifikasi Hasil Pengiriman

**User Story:** Sebagai Buyer, saya ingin mendapatkan konfirmasi setelah mengirim pesanan, sehingga saya tahu apakah pesanan berhasil diterima atau tidak.

#### Acceptance Criteria

1. WHEN GAS_Endpoint mengembalikan respons sukses, THE Notifier SHALL menampilkan pesan sukses yang terlihat jelas kepada Buyer.
2. WHEN GAS_Endpoint mengembalikan respons error atau terjadi kegagalan jaringan, THE Notifier SHALL menampilkan pesan error yang informatif kepada Buyer.
3. WHEN pengiriman data berhasil, THE Order_Form SHALL mereset semua field form ke nilai awal secara otomatis.
4. THE Notifier SHALL menampilkan notifikasi dengan desain yang konsisten dengan tema biru dan putih Order_Form.

---

### Requirement 8: Output Single File

**User Story:** Sebagai developer, saya ingin seluruh aplikasi tersedia dalam satu file HTML, sehingga deployment dapat dilakukan dengan mudah tanpa dependensi eksternal selain CDN.

#### Acceptance Criteria

1. THE Order_Form SHALL dikemas dalam satu file HTML tunggal yang berisi semua markup, style inline (via Tailwind CDN), dan JavaScript.
2. THE Order_Form SHALL memuat Tailwind CSS dari CDN tanpa memerlukan proses build.
3. THE Order_Form SHALL dapat dijalankan langsung di browser tanpa server lokal (kecuali untuk pengiriman data ke GAS_Endpoint yang memerlukan koneksi internet).
