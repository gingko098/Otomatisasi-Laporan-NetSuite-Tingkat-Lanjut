# 🚀 Framework Otomatisasi Laporan NetSuite Tingkat Lanjut

## 📖 Deskripsi
Framework ini adalah solusi terintegrasi di NetSuite untuk mengotomatisasi pengiriman laporan bisnis.  
Berbeda dengan skrip tunggal, solusi ini dirancang untuk **skalabilitas**, **fleksibilitas**, dan **pengelolaan terpusat**, memungkinkan tim Anda mengelola berbagai laporan dari satu tempat tanpa perlu mengubah kode.

---

## 🏗️ Arsitektur Solusi
Solusi ini terdiri dari tiga komponen utama yang saling terhubung:

1. **Custom Record "Report Configuration"**  
   Berfungsi sebagai database pusat untuk menyimpan semua detail konfigurasi laporan yang dibutuhkan (nama, sumber data, penerima, jadwal, dan format).

2. **Scheduled Script (Master Scheduler)**  
   Skrip yang berjalan rutin (misalnya, setiap jam) untuk memindai *Custom Record* dan mengidentifikasi laporan mana yang harus dijalankan.

3. **Map/Reduce Script (Report Processor)**  
   Skrip yang dipicu oleh *Master Scheduler* untuk mengambil satu konfigurasi laporan, memproses datanya, lalu mengirimkan email.  
   Solusi ini ideal untuk menangani data dalam jumlah besar dan menghindari batasan *governance*.

---

## ✨ Fitur Utama
- **Pengaturan Terpusat**: Semua konfigurasi laporan diatur melalui *Custom Record*, memudahkan pengelolaan oleh tim non-teknis.  
- **Dukungan Multi-Format**: Mampu menghasilkan laporan dalam format **CSV** dan **PDF** (dengan template kustom).  
- **Skalabilitas Tinggi**: Menggunakan skrip **Map/Reduce** untuk pemrosesan paralel, cocok untuk laporan dengan ribuan baris data.  
- **Fleksibilitas Jadwal**: Laporan dapat dijadwalkan secara Harian, Mingguan, atau Bulanan.  
- **Email Dinamis**: Penerima laporan diatur di *Custom Record*, tidak perlu *hardcode* dalam skrip.  

---

## ⚙️ Prasyarat
- Akses ke NetSuite dengan izin untuk membuat **Custom Record** dan melakukan *deployment* skrip.  
- Sebuah **Saved Search** yang akan digunakan sebagai sumber data.  
- (Opsional) Sebuah **Advanced PDF/HTML Template** jika Anda ingin mengirim laporan dalam format PDF.  

---

## 🚀 Instruksi Pemasangan (Deployment)

### Langkah 1: Pengaturan di NetSuite
1. **Buat Custom Record**  
   Navigasi ke **Customization > Lists, Records, & Fields > Record Types > New**.  
   - **Name**: `Report Configuration`  
   - **ID**: `customrecord_report_config`  

2. **Buat Fields untuk Custom Record**  
   Tambahkan *field* berikut:
   - `custrecord_rc_name` (Text) → Report Name  
   - `custrecord_rc_search_id` (Text) → Saved Search ID  
   - `custrecord_rc_recipients` (Long Text) → Recipients  
   - `custrecord_rc_file_type` (List/Record) → File Type (CSV / PDF)  
   - `custrecord_rc_pdf_template` (List/Record → File) → PDF Template ID  
   - `custrecord_rc_last_run_date` (Date) → Last Run Date  
   - `custrecord_rc_run_frequency` (List/Record) → Run Frequency (DAILY / WEEKLY / MONTHLY)  

---

### Langkah 2: Unggah dan Deploy Skrip
1. Unggah file skrip:  
   - **`report_master_scheduler.js`**  
   - **`report_processor_mr.js`**  
2. **Deploy `report_master_scheduler.js`**: Atur sebagai **Scheduled Script** dan jadwalkan untuk berjalan setiap jam atau sesuai kebutuhan.  
3. **Deploy `report_processor_mr.js`**: Atur sebagai **Map/Reduce Script**. Catat **ID skrip** (`customscript_...`) dan **ID deployment** (`customdeploy_...`).  

---

### Langkah 3: Konfigurasi Skrip
1. Buka kode **`report_master_scheduler.js`**.  
2. Pastikan `scriptId` dan `deploymentId` pada baris `task.create` sudah sesuai dengan ID skrip dan deployment *Map/Reduce* Anda:  
   ```javascript
   scriptId: 'customscript_report_processor',
   deploymentId: 'customdeploy_report_processor'


3. Simpan perubahan.

## ▶️ Cara Penggunaan

   1. Navigasi ke halaman Custom Record Report Configuration.

   2. Klik New Report Configuration.

   3. Isi field yang diperlukan (misalnya: Nama Laporan, ID Saved Search, Penerima, dll.).

   4. Pilih frekuensi eksekusi (Daily / Weekly / Monthly).

    Simpan.

➡️ Skrip Master Scheduler akan otomatis memproses laporan sesuai jadwal yang Anda tentukan.

## 📩 Contoh Email Output
   Subject: Weekly AR Aging Report
Hi Team,

Please find attached the weekly AR Aging report.

Best,
Finance Automation

## 📄 Lisensi

MIT License — bebas dipakai & dimodifikasi.