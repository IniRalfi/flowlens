# Changelog

Seluruh perubahan utama pada proyek **FlowLens IDS** dicatat di dokumen ini berdasarkan riwayat commit repositori.

## [0.1.0] — 2026-12-04

### Fitur Baru (`feat`)
- **`36ff065`** — Menambahkan generator nilai acak (*Random Flow*) di ML Flow Simulator beserta kontrol *sticky* untuk tombol `Jalankan Klasifikasi` agar pengujian lebih cepat tanpa scroll panjang.
- **`f40ac77`** — Menambahkan halaman **Panduan Fitur** dengan penjelasan bahasa awam untuk 20 parameter network flow serta memperbarui manifest di **Model Package Hub**.
- **`0f9f000`** — Membangun fondasi aplikasi web: backend **FastAPI**, frontend **Next.js (App Router + TypeScript + Tailwind CSS)**, sistem desain di `DESIGN.md`, dan runner `npm run dev` di root.

### Perbaikan (`fix`)
- **`26d2544`** — Menambahkan proxy `/api/:path*` melalui Next.js `rewrites()` dan memindahkan port backend lokal ke `8001` agar bebas konflik port dan CORS.
- **`b194b31`** — Menyesuaikan loader backend agar mendukung `ids2018_model_package.zip` (`model_pipeline.joblib`, `lightgbm`, `feature_schema.json` 20 fitur, `per_class_metrics`, dan `sample_presets.json`) serta patch kompatibilitas `SimpleImputer` scikit-learn 1.6.x → 1.9.x.

### Pemeliharaan & Dokumentasi (`chore`)
- **`e006f6f`** — Menambahkan `backend/artifacts/` dan `*.tsbuildinfo` ke `.gitignore` agar file model berukuran besar dan cache build tidak ikut ter-commit.
- **`42437b7`** — *Initial commit* berisi dokumen spesifikasi proyek di `docs/` (`PRD.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `AGENTS.md`, `ROADMAP.md`).
