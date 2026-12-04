# AGENTS.md — Aturan Kerja untuk Coding Agent (FlowLens IDS)

## Konteks Proyek
Aplikasi ini adalah **FlowLens IDS**, portal analitik *network flow*, *dashboard* visualisasi, simulasi prediksi *machine learning*, dan pusat unduh *model package* untuk Tugas Besar Analisis Big Data **Kelompok 10** (Rafli Pratama, Radika, dan Iqlima) menggunakan *dataset* **CSE-CIC-IDS2018**.

## Tech Stack & Aturan Desain
- **Frontend:** Next.js (App Router), TypeScript, dan Tailwind CSS. Gunakan satu mode tema yang konsisten (terang atau gelap) dengan warna solid yang seragam dan *layout* responsif.
- **Backend:** Layanan REST API (FastAPI atau Python service setara) yang memuat *model package* terlatih saat *startup*.
- **Larangan Keras:**
  - Jangan melatih ulang model ML secara *live* di *browser* atau saat *request* API berjalan.
  - Jangan mengubah atau memodifikasi file CSV/Parquet mentah di Google Drive dari aplikasi web.
  - Jangan membuat komponen atau *endpoint* di luar ruang lingkup MVP tanpa kejelasan kontrak data.

## Konvensi & Kualitas Kode
- Pisahkan *type definitions* TypeScript, *client* pemanggil API, komponen UI, dan data *mock/fallback* (jika *backend* belum dinyalakan saat *development* UI).
- Selalu tampilkan *loading state*, validasi input numerik pada form simulasi, dan pesan *error* yang informatif bila API gagal merespons.
- Pastikan seluruh variabel, *endpoint*, dan skema JSON konsisten dengan `PRD.md`, `ARCHITECTURE.md`, dan `API_CONTRACT.md`.