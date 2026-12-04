# API_CONTRACT.md — Kontrak Endpoint & Format JSON

Base URL backend lokal: `http://localhost:8000` (atau sesuai konfigurasi `NEXT_PUBLIC_API_URL` di frontend).

## 1. `GET /api/health`

Cek status layanan backend dan apakah model sudah termuat.

- **Response (`200 OK`):**

```json
{
  "status": "ok",
  "model_loaded": true,
  "model_name": "FlowLens IDS - HistGradientBoosting (Full Dataset)",
  "feature_count": 78
}
```

## 2. `GET /api/analytics/overview`
Mengambil ringkasan distribusi kelas, statistik dataset, dan metrik evaluasi model (`metrics.json`).

- **Response (`200 OK`):**

```json
{
  "total_flows": 16234946,
  "class_count": 15,
  "label_distribution": [
    { "label": "Benign", "total_flows": 13484705, "pct_flows": 83.07 }
  ],
  "metrics": {
    "macro_f1": 0.0,
    "weighted_f1": 0.0,
    "per_class": {}
  }
}
```

## 3. `GET /api/presets`
Mengambil daftar sample network flow (`sample_presets.json`) untuk tombol preset pada ML Flow Simulator.

- **Response (`200 OK`):**

```json
{
  "presets": [
    {
      "id": "benign",
      "label": "Benign",
      "features": {
        "Dst Port": 443.0,
        "Protocol": 6.0,
        "Flow Duration": 36022.0
      }
    }
  ]
}
```

## 4. `POST /api/predict`
Menjalankan inferensi untuk satu network flow berdasarkan urutan fitur di `feature_schema.json`.

- **Request Body:**

```json
{
  "features": {
    "Dst Port": 443.0,
    "Protocol": 6.0,
    "Flow Duration": 36022.0
  }
}
```

- **Response (`200 OK`):**

```json
{
  "predicted_label": "Benign",
  "confidence": 0.9942,
  "inference_ms": 2.35,
  "probabilities": [
    { "label": "Benign", "probability": 0.9942 }
  ]
}
```

## 5. `GET /api/model-package/download`
Mengembalikan file `flowlens_ids_model_package.zip` dengan header `Content-Type: application/zip`.
