# FlowLens IDS

**Analisis Lalu Lintas Jaringan dan Klasifikasi Pola Intrusi Siber Skala Besar Menggunakan Apache Spark (Studi Kasus CSE-CIC-IDS2018)**  
Tugas Besar Analisis Big Data — **Kelompok 10** (Rafli Pratama, Radika, Iqlima).

---

## Struktur Repositori

```text
flowlens/
├── backend/               # Layanan REST API FastAPI + loader model LightGBM
│   ├── app/               # Endpoint API, skema Pydantic, dan model loader
│   ├── artifacts/         # Tempat menaruh ids2018_model_package.zip (di-ignore Git)
│   └── requirements.txt
├── frontend/              # Portal Web Next.js (App Router, TypeScript, Tailwind CSS)
├── docs/                  # Spesifikasi proyek (PRD, Arsitektur, Kontrak API, Roadmap)
├── scripts/dev.mjs        # Runner gabungan backend + frontend via `npm run dev`
├── DESIGN.md              # Panduan sistem desain & aturan visual UI
└── CHANGELOG.md           # Catatan riwayat perubahan proyek
```

---

## Unduh Dataset & Model Package

File dataset olahan dan bundel model terlatih (`ids2018_model_package.zip`) tidak disimpan di Git karena ukurannya besar. Unduh melalui Google Drive resmi tim:

- **Google Drive Dataset & Model:** [Folder BigData — CSE-CIC-IDS2018 & Model Package](https://drive.google.com/drive/folders/1OgpfF3hL2_F7sTC93Hbh8gpNEfscuJHT?usp=drive_link)

Setelah mengunduh `ids2018_model_package.zip`, letakkan ke folder `backend/artifacts/`:

```bash
mkdir -p backend/artifacts
mv ~/Downloads/ids2018_model_package.zip backend/artifacts/
```

*(Opsional)* Jika Anda juga mengunduh `overview.json` dari hasil EDA, letakkan di `backend/artifacts/overview.json` agar distribusi dataset di dashboard dibaca langsung dari file tersebut.

---

## Menjalankan Aplikasi Secara Lokal

### Prasyarat
- **Python 3.10+** (beserta `venv` dan `pip`)
- **Node.js 20+** dan **npm**

### 1. Setup Backend (FastAPI)

```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install --upgrade pip
backend/.venv/bin/pip install -r backend/requirements.txt
```

### 2. Setup Frontend (Next.js)

```bash
cd frontend
npm install
cd ..
```

### 3. Jalankan Backend & Frontend Sekaligus

Dari root repositori (`flowlens/`):

```bash
npm run dev
```

Perintah ini akan menyalakan:
- **Frontend Portal:** `http://localhost:3000`
- **Backend FastAPI:** `http://localhost:8001` (otomatis di-proxy oleh Next.js melalui `/api/*` sehingga bebas CORS)

---

## Dokumentasi Terkait
- [PRD.md](./docs/PRD.md) — Ruang lingkup proyek & pembagian peran tim.
- [ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Alur *end-to-end* dari Google Colab/Drive hingga layanan web.
- [API_CONTRACT.md](./docs/API_CONTRACT.md) — Kontrak endpoint REST API & format JSON.
- [AGENTS.md](./docs/AGENTS.md) — Aturan kerja & konvensi *tech stack*.
- [ROADMAP.md](./docs/ROADMAP.md) — Peta jalan pengembangan bertahap.
- [DESIGN.md](./DESIGN.md) — Token warna, tipografi, dan standar UI.
- [CHANGELOG.md](./CHANGELOG.md) — Riwayat perubahan dari commit Git.
