# %% [markdown]
# # 01 — Ingestion & Cleaning (CSE-CIC-IDS2018 → Parquet)
# **PIC:** Rafli Pratama (Kelompok 10)
# **Runtime:** Google Colab CPU standar + Google Drive (`My Drive > BigData`).

# %%
from pathlib import Path
from pyspark.sql import DataFrame, SparkSession, functions as F
from pyspark.sql.types import DoubleType

BASE_DIR = Path("/content/drive/MyDrive/BigData")
RAW_DIR = BASE_DIR / "raw"
PROCESSED_DIR = BASE_DIR / "processed"
PARQUET_OUT = PROCESSED_DIR / "ids2018_parquet"
EDA_SAMPLE_OUT = PROCESSED_DIR / "eda_sample_100k.parquet"

CSV_FILES = [
    "02-14-2018.csv",
    "02-15-2018.csv",
    "02-16-2018.csv",
    "02-20-2018.csv",
    "02-21-2018.csv",
    "02-22-2018.csv",
    "02-23-2018.csv",
    "02-28-2018.csv",
    "03-01-2018.csv",
    "03-02-2018.csv",
]

NON_NUMERIC_COLS = {"Timestamp", "Label", "source_file"}
EXTRA_COLS_TO_DROP = {"Flow ID", "Src IP", "Src Port", "Dst IP"}


def create_spark_session() -> SparkSession:
    """Create a SparkSession tuned for Colab CPU standard runtime."""
    return (
        SparkSession.builder.appName("FlowLens-IDS-Ingestion")
        .config("spark.sql.parquet.compression.codec", "snappy")
        .config("spark.driver.memory", "8g")
        .getOrCreate()
    )


def normalize_dataframe(df: DataFrame, source_name: str, canonical_cols: list[str] | None = None) -> DataFrame:
    """Clean duplicate headers, drop extra ID/IP columns, and cast numeric features safely."""
    df = df.toDF(*[c.strip() for c in df.columns])

    cols_to_drop = [c for c in EXTRA_COLS_TO_DROP if c in df.columns]
    if cols_to_drop:
        df = df.drop(*cols_to_drop)

    if "Label" in df.columns:
        df = df.filter(F.col("Label").isNotNull() & (F.trim(F.col("Label")) != "Label"))

    for col_name in df.columns:
        if col_name in NON_NUMERIC_COLS:
            continue
        cleaned = F.when(
            F.lower(F.trim(F.col(col_name))).isin("infinity", "-infinity", "inf", "-inf", "nan", ""),
            F.lit(None),
        ).otherwise(F.col(col_name))
        df = df.withColumn(col_name, cleaned.cast(DoubleType()))

    df = df.withColumn("source_file", F.lit(source_name))

    if canonical_cols is not None:
        for missing_col in set(canonical_cols) - set(df.columns):
            dtype = DoubleType() if missing_col not in NON_NUMERIC_COLS else "string"
            df = df.withColumn(missing_col, F.lit(None).cast(dtype))
        df = df.select(*canonical_cols)

    return df


def run_ingestion() -> None:
    """Read raw CSE-CIC-IDS2018 CSVs, standardize schema, and write Parquet outputs."""
    spark = create_spark_session()
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)

    canonical_cols: list[str] | None = None
    unified_df: DataFrame | None = None

    for filename in CSV_FILES:
        file_path = RAW_DIR / filename
        if not file_path.exists():
            print(f"[SKIP] File tidak ditemukan: {file_path}")
            continue

        raw_df = spark.read.option("header", True).option("inferSchema", False).csv(str(file_path))
        norm_df = normalize_dataframe(raw_df, filename, canonical_cols)

        if canonical_cols is None:
            canonical_cols = norm_df.columns
        unified_df = norm_df if unified_df is None else unified_df.unionByName(norm_df)

    if unified_df is None:
        raise FileNotFoundError(f"Tidak ada file CSV yang ditemukan di {RAW_DIR}")

    unified_df.write.mode("overwrite").partitionBy("source_file").parquet(str(PARQUET_OUT))

    total_rows = unified_df.count()
    sample_fraction = min(1.0, 100_000 / max(total_rows, 1))
    unified_df.sample(withReplacement=False, fraction=sample_fraction, seed=42).limit(100_000).write.mode(
        "overwrite"
    ).parquet(str(EDA_SAMPLE_OUT))

    print(f"Ingestion selesai: {total_rows:,} rows -> {PARQUET_OUT}")
    spark.stop()


if __name__ == "__main__":
    run_ingestion()
