# %% [markdown]
# # 03 — Training, Evaluation & Model Packaging
# **PIC:** Radika (Kelompok 10)
# **Output:** `My Drive > BigData > models/flowlens_ids_model_package.zip`

# %%
import json
import zipfile
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import train_test_split

BASE_DIR = Path("/content/drive/MyDrive/BigData")
PARQUET_IN = BASE_DIR / "processed" / "ids2018_parquet"
MODELS_DIR = BASE_DIR / "models"
PACKAGE_DIR = MODELS_DIR / "package_staging"
PACKAGE_ZIP = MODELS_DIR / "flowlens_ids_model_package.zip"

EXCLUDED_COLS = {"Timestamp", "source_file", "Label"}


def build_presets(df: pd.DataFrame, feature_cols: list[str], max_per_class: int = 1) -> list[dict]:
    """Extract representative sample flows per class for the ML Flow Simulator."""
    presets = []
    for label, group in df.groupby("Label"):
        row = group.iloc[0]
        preset_id = str(label).lower().replace(" ", "_").replace("-", "_")
        presets.append(
            {
                "id": preset_id,
                "label": str(label),
                "features": {col: float(row[col]) if pd.notna(row[col]) else 0.0 for col in feature_cols},
            }
        )
        if max_per_class > 1:
            break
    return presets


def run_training_and_packaging() -> None:
    """Train HistGradientBoostingClassifier and package artifacts into a zip bundle."""
    PACKAGE_DIR.mkdir(parents=True, exist_ok=True)
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    df = pd.read_parquet(PARQUET_IN)
    df = df.dropna(subset=["Label"])

    feature_cols = [c for c in df.columns if c not in EXCLUDED_COLS]
    X = df[feature_cols].replace([np.inf, -np.inf], np.nan)

    labels = sorted(df["Label"].astype(str).unique())
    label_to_idx = {label: idx for idx, label in enumerate(labels)}
    idx_to_label = {str(idx): label for label, idx in label_to_idx.items()}
    y = df["Label"].astype(str).map(label_to_idx).to_numpy()

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = HistGradientBoostingClassifier(
        max_iter=200,
        learning_rate=0.1,
        random_state=42,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    report = classification_report(
        y_test,
        y_pred,
        target_names=labels,
        output_dict=True,
        zero_division=0,
    )

    metrics_payload = {
        "model_name": "FlowLens IDS - HistGradientBoosting (Full Dataset)",
        "feature_count": len(feature_cols),
        "macro_f1": round(float(f1_score(y_test, y_pred, average="macro", zero_division=0)), 4),
        "weighted_f1": round(float(f1_score(y_test, y_pred, average="weighted", zero_division=0)), 4),
        "per_class": {
            label: {
                "precision": round(float(report[label]["precision"]), 4),
                "recall": round(float(report[label]["recall"]), 4),
                "f1_score": round(float(report[label]["f1-score"]), 4),
                "support": int(report[label]["support"]),
            }
            for label in labels
        },
    }

    joblib.dump(model, PACKAGE_DIR / "model.joblib")
    (PACKAGE_DIR / "feature_schema.json").write_text(
        json.dumps({"features": feature_cols}, indent=2), encoding="utf-8"
    )
    (PACKAGE_DIR / "label_mapping.json").write_text(
        json.dumps(idx_to_label, indent=2), encoding="utf-8"
    )
    (PACKAGE_DIR / "metrics.json").write_text(
        json.dumps(metrics_payload, indent=2), encoding="utf-8"
    )
    (PACKAGE_DIR / "sample_presets.json").write_text(
        json.dumps({"presets": build_presets(df, feature_cols)}, indent=2), encoding="utf-8"
    )

    with zipfile.ZipFile(PACKAGE_ZIP, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for artifact in PACKAGE_DIR.iterdir():
            zf.write(artifact, arcname=artifact.name)

    print(f"Model package tersimpan di: {PACKAGE_ZIP} (macro_f1={metrics_payload['macro_f1']})")


if __name__ == "__main__":
    run_training_and_packaging()
