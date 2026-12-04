# ARCHITECTURE.md — Arsitektur Sistem FlowLens IDS

## Gambaran Alur End-to-End
1. **Ingestion & Cleaning (Rafli — Google Colab + Google Drive):**
   - Membaca 10 file CSV mentah (`02-14-2018.csv` s.d. `03-02-2018.csv`) dari `My Drive > BigData > raw`.
   - Menyeragamkan skema kolom (termasuk menangani kolom ekstra pada `02-20-2018.csv`), menghapus baris *header* duplikat, dan mengubah nilai `Infinity`/`-Infinity`/teks tidak valid menjadi `NULL`/`NaN`.
   - Menyimpan hasil terpartisi ke `My Drive > BigData > processed/ids2018_parquet/` serta sample ke `eda_sample_100k.parquet`.
2. **Exploratory Data Analysis & Dashboard Data (Iqlima — Google Colab):**
   - Menghitung distribusi label penuh (`Benign` vs berbagai kelas serangan), statistik fitur per kelas, dan persentase *missing value* (`Timestamp` 100% kosong akibat gagal cast numerik).
   - Mengekspor ringkasan JSON/CSV dan aset visualisasi ke `My Drive > BigData > eda_outputs/`.
3. **Training, Evaluation & Model Packaging (Radika — Google Colab):**
   - Melatih model klasifikasi intrusi pada seluruh dataset Parquet (mengecualikan `Timestamp` dan `source_file`).
   - Mengemas artefak ke `My Drive > BigData > models/flowlens_ids_model_package.zip` berisi:
     - `model.joblib` (model terlatih; serta *scaler*/preprocessor jika dipakai)
     - `feature_schema.json`
     - `label_mapping.json`
     - `metrics.json`
     - `sample_presets.json`
4. **Web & Inference Service (Rafli — Frontend & Backend):**
   - **Frontend (Next.js App Router):** Menyajikan halaman/bagian *Overview & Pipeline*, *Analytics Dashboard*, *ML Flow Simulator*, dan *Model Package Hub*.
   - **Backend (FastAPI):** Memuat `flowlens_ids_model_package.zip` saat *startup*, membaca ringkasan analitik/metrik, melayani inferensi `POST /api/predict`, dan menyediakan unduhan paket model.