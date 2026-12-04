# %% [markdown]
# # 02 — Exploratory Data Analysis & Dashboard Data Export
# **PIC:** Iqlima (Kelompok 10)
# **Output:** Ringkasan JSON/CSV di `My Drive > BigData > eda_outputs/`.

# %%
import json
from pathlib import Path
from pyspark.sql import SparkSession, functions as F

BASE_DIR = Path("/content/drive/MyDrive/BigData")
PARQUET_IN = BASE_DIR / "processed" / "ids2018_parquet"
EDA_OUT_DIR = BASE_DIR / "eda_outputs"


def run_eda() -> None:
    """Compute class distribution, missing-value report, and per-class feature stats."""
    spark = SparkSession.builder.appName("FlowLens-IDS-EDA").getOrCreate()
    EDA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    df = spark.read.parquet(str(PARQUET_IN))
    total_flows = df.count()

    label_rows = (
        df.groupBy("Label")
        .agg(F.count("*").alias("total_flows"))
        .orderBy(F.desc("total_flows"))
        .collect()
    )

    label_distribution = [
        {
            "label": row["Label"],
            "total_flows": int(row["total_flows"]),
            "pct_flows": round((row["total_flows"] / total_flows) * 100, 2),
        }
        for row in label_rows
    ]

    overview_payload = {
        "total_flows": int(total_flows),
        "class_count": len(label_distribution),
        "label_distribution": label_distribution,
    }
    (EDA_OUT_DIR / "overview.json").write_text(json.dumps(overview_payload, indent=2), encoding="utf-8")

    # Missing value percentage per column
    null_exprs = [F.sum(F.when(F.col(c).isNull(), 1).otherwise(0)).alias(c) for c in df.columns]
    null_counts = df.agg(*null_exprs).collect()[0].asDict()
    missing_report = [
        {
            "column": col,
            "null_count": int(cnt),
            "pct_missing": round((cnt / max(total_flows, 1)) * 100, 4),
        }
        for col, cnt in null_counts.items()
    ]
    (EDA_OUT_DIR / "missing_values.json").write_text(json.dumps(missing_report, indent=2), encoding="utf-8")

    # Summary statistics on key traffic features per class
    key_features = [c for c in ("Dst Port", "Protocol", "Flow Duration", "Tot Fwd Pkts", "Tot Bwd Pkts") if c in df.columns]
    if key_features:
        agg_exprs = []
        for feat in key_features:
            agg_exprs.extend([
                F.mean(feat).alias(f"{feat}_mean"),
                F.stddev(feat).alias(f"{feat}_std"),
            ])
        stats_df = df.groupBy("Label").agg(*agg_exprs)
        stats_df.coalesce(1).write.mode("overwrite").option("header", True).csv(
            str(EDA_OUT_DIR / "feature_stats_by_class")
        )

    print(f"EDA selesai: {total_flows:,} flows, {len(label_distribution)} kelas -> {EDA_OUT_DIR}")
    spark.stop()


if __name__ == "__main__":
    run_eda()
