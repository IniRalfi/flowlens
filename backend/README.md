# FlowLens IDS Backend (FastAPI)

Layanan REST API untuk memuat `flowlens_ids_model_package.zip` saat *startup*, menyajikan ringkasan analitik EDA (`overview.json`), melayani inferensi `POST /api/predict`, dan menyediakan unduhan paket model.

## Menjalankan Secara Lokal

1. Letakkan artefak hasil Colab di `backend/artifacts/`:
   - `flowlens_ids_model_package.zip`
   - `overview.json` (opsional, dari `eda_outputs/overview.json`)
2. Install dependensi dan jalankan server:
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8000
   ```
