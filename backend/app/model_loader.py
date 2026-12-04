import json
import time
import zipfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional

import joblib
import numpy as np

from .config import EDA_OVERVIEW_JSON, MODEL_PACKAGE_ZIP


@dataclass
class ModelPackageState:
    """Holds the loaded FlowLens IDS model artifacts in memory."""

    model_loaded: bool = False
    model_name: str = "FlowLens IDS - HistGradientBoosting (Full Dataset)"
    model: Any = None
    scaler: Any = None
    feature_names: List[str] = field(default_factory=list)
    label_mapping: Dict[str, str] = field(default_factory=dict)
    metrics: Dict[str, Any] = field(default_factory=dict)
    presets: List[Dict[str, Any]] = field(default_factory=list)
    overview: Optional[Dict[str, Any]] = None
    zip_path: Path = MODEL_PACKAGE_ZIP
    load_error: Optional[str] = None


def _read_json_from_zip(zf: zipfile.ZipFile, filename: str) -> Any:
    with zf.open(filename) as handle:
        return json.load(handle)


def load_artifacts() -> ModelPackageState:
    """Load model package zip and EDA overview at application startup."""
    state = ModelPackageState()

    if EDA_OVERVIEW_JSON.exists():
        try:
            state.overview = json.loads(EDA_OVERVIEW_JSON.read_text(encoding="utf-8"))
        except Exception as exc:
            state.load_error = f"Gagal membaca overview.json: {exc}"

    if not MODEL_PACKAGE_ZIP.exists():
        state.load_error = (
            f"Model package tidak ditemukan di {MODEL_PACKAGE_ZIP}. "
            "Letakkan flowlens_ids_model_package.zip dari Colab ke folder tersebut."
        )
        return state

    extract_dir = MODEL_PACKAGE_ZIP.parent / "_extracted_package"
    extract_dir.mkdir(parents=True, exist_ok=True)

    try:
        with zipfile.ZipFile(MODEL_PACKAGE_ZIP, "r") as zf:
            names = set(zf.namelist())
            zf.extractall(extract_dir)

            if "feature_schema.json" in names:
                schema_data = _read_json_from_zip(zf, "feature_schema.json")
                state.feature_names = (
                    schema_data.get("features", schema_data)
                    if isinstance(schema_data, dict)
                    else list(schema_data)
                )

            if "label_mapping.json" in names:
                raw_mapping = _read_json_from_zip(zf, "label_mapping.json")
                state.label_mapping = {str(k): str(v) for k, v in raw_mapping.items()}

            if "metrics.json" in names:
                state.metrics = _read_json_from_zip(zf, "metrics.json")
                if "model_name" in state.metrics:
                    state.model_name = str(state.metrics["model_name"])

            if "sample_presets.json" in names:
                presets_data = _read_json_from_zip(zf, "sample_presets.json")
                state.presets = (
                    presets_data.get("presets", presets_data)
                    if isinstance(presets_data, dict)
                    else list(presets_data)
                )

        model_path = extract_dir / "model.joblib"
        if not model_path.exists():
            state.load_error = "File model.joblib tidak ditemukan di dalam zip."
            return state

        state.model = joblib.load(model_path)

        scaler_path = extract_dir / "scaler.joblib"
        if scaler_path.exists():
            state.scaler = joblib.load(scaler_path)

        state.model_loaded = True
        state.load_error = None
    except Exception as exc:
        state.model_loaded = False
        state.load_error = f"Gagal memuat model package: {exc}"

    return state


def predict_flow(state: ModelPackageState, features: Dict[str, float]) -> Dict[str, Any]:
    """Run single-flow inference ordered strictly by feature_schema.json."""
    if not state.model_loaded or state.model is None:
        raise RuntimeError(state.load_error or "Model belum termuat.")

    ordered_cols = state.feature_names or list(features.keys())
    vector = np.array([[float(features.get(col, 0.0)) for col in ordered_cols]], dtype=np.float64)
    if state.scaler is not None:
        vector = state.scaler.transform(vector)

    start = time.perf_counter()
    if hasattr(state.model, "predict_proba"):
        probs = state.model.predict_proba(vector)[0]
        classes = getattr(state.model, "classes_", list(range(len(probs))))
        prob_items = []
        for idx, prob in zip(classes, probs):
            label = state.label_mapping.get(str(idx), str(idx))
            prob_items.append({"label": label, "probability": round(float(prob), 4)})
        prob_items.sort(key=lambda item: item["probability"], reverse=True)
        predicted_label = prob_items[0]["label"]
        confidence = prob_items[0]["probability"]
    else:
        raw_pred = state.model.predict(vector)[0]
        predicted_label = state.label_mapping.get(str(raw_pred), str(raw_pred))
        confidence = 1.0
        prob_items = [{"label": predicted_label, "probability": 1.0}]

    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    return {
        "predicted_label": predicted_label,
        "confidence": confidence,
        "inference_ms": elapsed_ms,
        "probabilities": prob_items,
    }
