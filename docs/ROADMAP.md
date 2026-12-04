# ROADMAP.md — Rencana Pengembangan FlowLens IDS

Dokumen ini merangkum peta jalan (*roadmap*) pengembangan **FlowLens IDS** (Kelompok 10 — Tugas Besar Analisis Big Data) berdasarkan [PRD.md](./PRD.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [API_CONTRACT.md](./API_CONTRACT.md), dan [AGENTS.md](./AGENTS.md).

---

## Status Proyek Saat Ini

- **Sudah tersedia:** Spesifikasi awal di folder `docs/` (`PRD.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `AGENTS.md`).
- **Belum tersedia di repositori:** Kode *backend* (FastAPI), kode *frontend* (Next.js), dan artefak *model package* / *EDA outputs* (yang diproses di Google Colab & Google Drive).

---

## Fase 1 — Data Pipeline, EDA & Model Packaging (Google Colab + Drive)

Fokus: Menyiapkan data bersih, hasil analisis eksploratif, dan paket model siap pakai sebelum integrasi ke aplikasi web.

- [ ] **1.1 Ingestion & Cleaning Parquet** *(PIC: Rafli)*
  - Membaca 10 file CSV mentah (`02-14-2018.csv` s.d. `03-02-2018.csv`) dari `My Drive > BigData > raw`.
  - Menyeragamkan skema kolom (termasuk kolom ekstra di `02-20-2018.csv`), menghapus *header* duplikat, dan menormalkan nilai `Infinity`/`-Infinity`/teks tidak valid menjadi `NULL`/`NaN`.
  - Menyimpan output terpartisi ke `My Drive > BigData > processed/ids2018_parquet/` dan sampel ke `eda_sample_100k.parquet`.
- [ ] **1.2 Exploratory Data Analysis (EDA) & Aset Dashboard** *(PIC: Iqlima)*
  - Menghitung distribusi 15 kelas (`Benign` vs kelas serangan), statistik fitur per kelas, dan laporan *missing value* (termasuk `Timestamp` yang 100% kosong setelah cast numerik).
  - Mengekspor ringkasan JSON/CSV ke `My Drive > BigData > eda_outputs/` sesuai format `GET /api/analytics/overview` (`total_flows`, `class_count`, `label_distribution`).
- [ ] **1.3 Training, Evaluasi & Packaging Model** *(PIC: Radika)*
  - Melatih model klasifikasi intrusi (mis. `HistGradientBoosting`) pada dataset Parquet penuh dengan mengecualikan `Timestamp` dan `source_file` (78 fitur).
  - Mengevaluasi metrik (`macro_f1`, `weighted_f1`, `per_class`) dan menyusun preset sampel *network flow* untuk simulator.
  - Mengemas `My Drive > BigData > models/flowlens_ids_model_package.zip` berisi:
    - `model.joblib` (serta *scaler*/preprocessor bila digunakan)
    - `feature_schema.json`
    - `label_mapping.json`
    - `metrics.json`
    - `sample_presets.json`

---

## Fase 2 — Backend Inference & Analytics Service (FastAPI)

Fokus: Menyediakan REST API lokal yang memuat paket model saat *startup* dan melayani frontend sesuai [API_CONTRACT.md](./API_CONTRACT.md). *(PIC: Rafli)*

- [ ] **2.1 Inisialisasi Proyek Backend**
  - Membuat struktur `backend/` (FastAPI, Uvicorn, `joblib`, `scikit-learn`, `pydantic`, CORS middleware).
  - Menyiapkan konfigurasi lokasi/ekstraksi `flowlens_ids_model_package.zip` dan `eda_outputs/` saat aplikasi *startup* (tanpa melatih ulang model saat runtime atau mengubah data mentah di Drive).
- [ ] **2.2 Implementasi Endpoint MVP**
  - `GET /api/health` — status layanan, `model_loaded`, `model_name`, dan `feature_count`.
  - `GET /api/analytics/overview` — ringkasan `total_flows`, `class_count`, `label_distribution`, dan `metrics`.
  - `GET /api/presets` — daftar preset *network flow* dari `sample_presets.json`.
  - `POST /api/predict` — validasi 78 fitur numerik sesuai urutan `feature_schema.json`, mengembalikan `predicted_label`, `confidence`, `inference_ms`, dan `probabilities`.
  - `GET /api/model-package/download` — mengirim `flowlens_ids_model_package.zip` dengan `Content-Type: application/zip`.
- [ ] **2.3 Pengujian Kontrak API**
  - Memverifikasi seluruh skema request/response dan penanganan error (input tidak valid, model belum termuat).

---

## Fase 3 — Frontend Portal Web (Next.js App Router + TypeScript + Tailwind CSS)

Fokus: Membangun antarmuka **FlowLens IDS** yang bersih, responsif, dan konsisten dalam satu mode tema sesuai [AGENTS.md](./AGENTS.md). *(PIC: Rafli, bahan visualisasi dari Iqlima)*

- [ ] **3.1 Fondasi Frontend & Arsitektur Kode**
  - Inisialisasi Next.js (App Router, TypeScript, Tailwind CSS) di `frontend/`.
  - Memisahkan folder untuk *type definitions* (`types/`), *API client* (`lib/api.ts` menggunakan `NEXT_PUBLIC_API_URL`), komponen UI (`components/`), dan data *mock/fallback* (`lib/mock.ts`) agar UI tetap bisa dikembangkan sebelum backend aktif.
  - Menetapkan satu mode tema yang konsisten (terang atau gelap) dengan palet warna solid dan *layout* responsif.
- [ ] **3.2 Halaman & Fitur MVP**
  - **Overview & Pipeline:** Ringkasan proyek CSE-CIC-IDS2018, alur Spark → Parquet → Model, serta status koneksi backend (`/api/health`).
  - **Analytics Dashboard:** Visualisasi distribusi 15 kelas, ketimpangan kelas (`class imbalance`), statistik dataset, dan metrik performa model (`macro_f1`, `weighted_f1`, `per_class`) dari `/api/analytics/overview`.
  - **ML Flow Simulator:** Form input fitur numerik dengan tombol preset (`/api/presets`), validasi input, *loading state*, pesan *error* informatif, dan tampilan hasil prediksi + probabilitas (`/api/predict`).
  - **Model Package Hub:** Informasi isi paket model, jumlah fitur, dan tombol unduh `flowlens_ids_model_package.zip` (`/api/model-package/download`).

---

## Fase 4 — Integrasi End-to-End, Polishing & Presentasi

Fokus: Menyatukan seluruh hasil kerja tim dan memastikan aplikasi siap didemokan. *(PIC: Rafli, Radika, Iqlima)*

- [ ] **4.1 Integrasi Model Asli & Data EDA**
  - Mengganti data *mock/fallback* dengan output nyata dari `flowlens_ids_model_package.zip` dan `eda_outputs/`.
  - Uji coba *end-to-end* dari frontend → FastAPI → prediksi model → dashboard.
- [ ] **4.2 Perbaikan Dokumentasi & Kebersihan Repo**
  - Merapikan format markdown di `docs/API_CONTRACT.md` (menutup blok kode JSON pada `GET /api/health`) dan menghapus sisa tag sitasi `[cite: ...]` di `docs/PRD.md`.
  - Menambahkan `README.md` di root berisi panduan menjalankan `backend/` dan `frontend/` secara lokal.
- [ ] **4.3 Finalisasi Presentasi & Laporan** *(PIC: Iqlima + Tim)*
  - Menyusun *slide* presentasi, laporan akhir, dan skenario demo langsung menggunakan *ML Flow Simulator* dan *Analytics Dashboard*.
