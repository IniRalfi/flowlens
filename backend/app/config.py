from pathlib import Path
import os


BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = Path(os.getenv("FLOWLENS_ARTIFACTS_DIR", BASE_DIR / "artifacts"))
MODEL_PACKAGE_ZIP = Path(
    os.getenv("FLOWLENS_MODEL_ZIP", ARTIFACTS_DIR / "ids2018_model_package.zip")
)
EDA_OVERVIEW_JSON = Path(
    os.getenv("FLOWLENS_OVERVIEW_JSON", ARTIFACTS_DIR / "overview.json")
)
ALLOWED_ORIGINS = os.getenv(
    "FLOWLENS_CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",")
