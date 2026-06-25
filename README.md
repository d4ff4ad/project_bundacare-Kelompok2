# 🌸 BundaCare - Sistem Pakar Skrining Kesehatan Kehamilan

BundaCare adalah aplikasi sistem pakar (*expert system*) berbasis web yang dirancang untuk membantu ibu hamil (Bunda) melakukan skrining awal secara mandiri terhadap potensi gangguan kesehatan atau penyakit kehamilan. Sistem ini menggunakan metode **Certainty Factor (CF)** untuk penanganan ketidakpastian dan **Adaptive Questioning (Pertanyaan Adaptif)** untuk alur tanya-jawab yang efisien dan interaktif.

---

## 🛠️ Apa Saja Yang Sudah Dikerjakan?

1. **Pemodelan 12 Penyakit Kehamilan (P01 - P12)**
   * Telah dipetakan 12 penyakit kehamilan utama lengkap dengan deskripsi medis, penyebab, tindakan pencegahan, dan solusi rujukan medis berdasarkan jurnal kredibel.
2. **Pemetaan 60 Gejala Klinis (G001 - G060)**
   * Perekaman 60 gejala klinis yang dapat dirasakan selama masa kehamilan untuk membedakan indikasi medis secara presisi.
3. **Penyusunan 53 Aturan Basis Pengetahuan (Rules)**
   * Mengintegrasikan bobot keyakinan pakar (`cf_pakar`) dari penelitian/jurnal medis ke dalam database untuk menghubungkan gejala dengan penyakit terkait.
4. **Mesin Inferensi Certainty Factor**
   * Pembangunan logika perhitungan matematis akumulasi kepastian diagnosis secara bertahap.
5. **Algoritme Pertanyaan Adaptif (Adaptive Questioning)**
   * Mekanisme pemilihan pertanyaan secara dinamis berdasarkan respons sebelumnya untuk menghemat waktu wawancara pasien.
6. **Dashboard & Halaman Interaktif (Frontend)**
   * Menggunakan React & Inertia.js untuk antarmuka yang modern, dinamis, dan responsif.
   * Dashboard pengguna dengan statistik, ringkasan diagnosis terakhir, dan akses cepat ke layanan.
7. **Fitur Admin Panel Lengkap**
   * CRUD Gejala, Penyakit, Manajemen Basis Pengetahuan (Rule), serta log riwayat pemeriksaan seluruh pengguna.

---

## 🏛️ Arsitektur Sistem

Aplikasi ini dibangun menggunakan arsitektur **Model-View-Controller-Service (MVCS)** dengan integrasi Laravel di Backend dan React di Frontend via Inertia.js.

```mermaid
graph TD
    subgraph Frontend (React + Inertia.js)
        UI[Antarmuka Chatbot / Dashboard]
        Inertia[Inertia.js Router]
    end

    subgraph Backend (Laravel)
        Ctrl[ConsultationController]
        
        subgraph Service Layer (Inference Engine)
            CS[ConsultationService]
            CF[CertaintyFactorService]
            AQ[AdaptiveQuestionService]
        end
        
        Repo[ConsultationRepository]
        Model[Eloquent Models]
    end

    subgraph Database
        DB[(SQLite / Database Tables)]
    end

    UI <--> Inertia
    Inertia <--> Ctrl
    Ctrl <--> CS
    CS <--> CF
    CS <--> AQ
    CS <--> Repo
    Repo <--> Model
    Model <--> DB
```

### Penjelasan Komponen Arsitektur:

1. **Working Memory (Laravel Session)**
   * Berfungsi sebagai memori jangka pendek sistem. Menyimpan gejala yang telah dijawab (`consultation_answers`) dan daftar pertanyaan yang sudah diajukan (`consultation_asked`).
2. **Knowledge Base (Database Relasional)**
   * Berfungsi sebagai memori jangka panjang sistem. Menyimpan tabel `penyakits` (fakta penyakit), `gejalas` (fakta gejala), dan `basis_pengetahuans` (relasi IF-THEN beserta bobot kepastian pakar `cf_pakar`).
3. **Inference Engine (Service Layer)**
   * **`CertaintyFactorService`**: Mesin hitung yang mengeksekusi kalkulasi Certainty Factor sementara dan akhir.
   * **`AdaptiveQuestionService`**: Mesin pengendali alur penelusuran (*reasoning controller*) yang bertugas mencari pertanyaan selanjutnya secara dinamis dan menentukan kapan diagnosis dapat dihentikan.

---

## 🔄 Alur & Flowchart Aplikasi (Flow)

### 1. Alur Konsultasi Pengguna (User Journey)

```mermaid
flowchart TD
    A([Mulai Sesi Konsultasi]) --> B[Sistem Inisialisasi Memori Kerja / Session]
    B --> C[Sistem Menyodorkan Gejala Terpopuler / Pertama]
    C --> D{Bunda Menjawab?}
    D -- Ya/Mungkin/Ragu-ragu --> E[Simpan Jawaban ke Memori Kerja]
    D -- Tidak --> E
    E --> F{Kondisi Selesai Terpenuhi?}
    F -- Tidak --> G[Hitung Leading Disease & Cari Gejala Berikutnya]
    G --> C
    F -- Ya --> H[Kalkulasi Skor CF Akhir & Tentukan Rangking]
    H --> I[Simpan Hasil ke Database & Hapus Session]
    I --> J([Tampilkan Hasil Diagnosis & Solusi Medis])
```

### 2. Alur Pengambilan Keputusan Dinamis (Adaptive Questioning Loop)

```mermaid
flowchart TD
    A[Mulai Pemilihan Pertanyaan] --> B{Apakah askedSymptomIds Kosong?}
    B -- Ya --> C[Pilih Gejala Terpopuler/Paling Banyak Relasi]
    B -- Tidak --> D[Jalankan filterPossibleDiseases]
    D --> E[Hitung CF Sementara untuk Semua Kandidat Penyakit]
    E --> F[Temukan Penyakit dengan Potensi Tertinggi / Leading Disease]
    F --> G[Cari Gejala Milik Leading Disease yang Belum Ditanyakan]
    G --> H{Apakah Gejala Tersisa Ada?}
    H -- Ya --> I[Pilih Gejala dengan cf_pakar Terbesar]
    H -- Tidak --> J[Cari di Kandidat Penyakit Kedua Terkuat]
    J --> I
    I --> K([Kembalikan Gejala sebagai Pertanyaan])
```

---

## 📐 Metode Perhitungan (Certainty Factor)

Certainty Factor (CF) digunakan untuk memodelkan tingkat keyakinan seorang pakar dan pengguna.

### 1. Menghitung Nilai CF untuk Satu Gejala:
$$\text{CF}_{\text{gejala}} = \text{CF}_{\text{pakar}} \times \text{CF}_{\text{user}}$$

### 2. Mengombinasikan Gejala-Gejala (CF Combine):
Jika ada lebih dari satu gejala yang dialami untuk satu penyakit, nilainya dikombinasikan secara bertahap menggunakan rumus:
$$\text{CF}_{\text{combine}} = \text{CF}_{\text{old}} + (\text{CF}_{\text{new}} \times (1 - \text{CF}_{\text{old}}))$$

### Contoh Kasus Riwayat:
Jika Bunda memilih **Kehamilan Ektopik (P01)**:
* Gejala **Nyeri seluruh perut (G034)** $\rightarrow$ CF Pakar = $0.8$, Jawaban User = Sangat Yakin ($1.0$) $\rightarrow$ CF1 = $0.8 \times 1.0 = 0.8$
* Gejala **Syok (G035)** $\rightarrow$ CF Pakar = $0.9$, Jawaban User = Cukup Yakin ($0.8$) $\rightarrow$ CF2 = $0.9 \times 0.8 = 0.72$

Kalkulasi Kombinasi:
$$\text{CF}_{\text{combine}} = 0.8 + (0.72 \times (1 - 0.8))$$
$$\text{CF}_{\text{combine}} = 0.8 + (0.72 \times 0.2)$$
$$\text{CF}_{\text{combine}} = 0.8 + 0.144 = 0.944 \ (94.4\%)$$

---

## 🚀 Cara Menjalankan Project

### Prerequisites
* PHP >= 8.2
* Composer
* Node.js & NPM

### Setup & Jalankan
1. Clone repositori ke server lokal Anda.
2. Salin `.env.example` menjadi `.env` (Koneksi SQLite diatur otomatis melalui `database.sqlite`).
3. Jalankan instalasi dependensi backend:
   ```bash
   composer install
   ```
4. Jalankan migrasi dan seeder awal:
   ```bash
   php artisan migrate:fresh --seed
   ```
5. Jalankan unit & feature testing untuk memastikan semua formula dan integrasi berjalan sempurna:
   ```bash
   php artisan test
   ```
6. Jalankan server backend:
   ```bash
   php artisan serve
   ```
7. Jalankan compiler frontend (di terminal terpisah):
   ```bash
   npm install
   npm run dev
   ```
8. Akses aplikasi di browser Anda via `http://localhost:8000`.

---

### Akun Demo (Seeded)
* **Admin Account**: `admin@bundacare.com` | Password: `password`
* **User Account**: `bunda@bundacare.com` | Password: `password`
