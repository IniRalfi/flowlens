# FlowLens IDS

**Analisis Lalu Lintas Jaringan dan Klasifikasi Pola Intrusi Siber Skala Besar Menggunakan Apache Spark (Studi Kasus CSE-CIC-IDS2018)**  
Tugas Besar Analisis Big Data — **Kelompok 10** (Rafli Pratama, Radika, Iqlima).

## Struktur Repositori

```text
flowlens/
├── docs/                  # Spesifikasi proyek (PRD, Arsitektur, Kontrak API, Roadmap)
├── pipelines/             # Fase 1: Skrip PySpark & ML untuk Google Colab + Google Drive
│   ├── 01_ingestion_cleaning.py
│   ├── 02_eda_dashboard_export.py
│   └── 03_train_and_package.py
├── backend/               # Fase 2: Layanan REST API FastAPI (akan dibuat)
└── frontend/              # Fase 3: Portal Web Next.js App Router + Tailwind (akan dibuat)
```

## Dokumentasi Utama
- [PRD.md](./docs/PRD.md) — Ruang lingkup proyek & pembagian peran tim.
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Alur *end-to-end* dari Colab/Drive hingga Web & Inference Service.
- [API_CONTRACT.md](./docs/API_CONTRACT.md) — Kontrak endpoint REST API & format JSON.
- [AGENTS.md](./docs/AGENTS.md) — Aturan kerja & konvensi *tech stack*.
- [ROADMAP.md](./docs/ROADMAP.md) — Peta jalan pengembangan bertahap.

## Fase 1 — Menjalankan Pipeline di Google Colab
Skrip di `pipelines/` disusun dalam format sel (`# %%`) agar mudah dijalankan langsung di Google Colab maupun diedit di editor lokal:
1. Mount Google Drive (`My Drive > BigData > raw`, `processed`, `eda_outputs`, `models`).
2. Jalankan `01_ingestion_cleaning.py` (CPU standar) untuk menghasilkan `processed/ids2018_parquet/` dan `eda_sample_100k.parquet`.
3. Jalankan `02_eda_dashboard_export.py` untuk mengekspor ringkasan JSON/CSV ke `eda_outputs/`.
4. Jalankan `03_train_and_package.py` untuk melatih model (78 fitur, tanpa `Timestamp` & `source_file`) dan mengemas `models/flowlens_ids_model_package.zip`.
