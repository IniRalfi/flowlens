from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .config import ALLOWED_ORIGINS
from .model_loader import ModelPackageState, load_artifacts, predict_flow
from .schemas import (
    AnalyticsOverviewResponse,
    HealthResponse,
    PredictRequest,
    PredictResponse,
    PresetsResponse,
)

app_state: ModelPackageState = ModelPackageState()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    global app_state
    app_state = load_artifacts()
    yield


app = FastAPI(
    title="FlowLens IDS API",
    version="0.1.0",
    description="REST API analitik dan inferensi intrusi jaringan CSE-CIC-IDS2018.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
def get_health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        model_loaded=app_state.model_loaded,
        model_name=app_state.model_name,
        feature_count=len(app_state.feature_names) or 78,
    )


@app.get("/api/analytics/overview", response_model=AnalyticsOverviewResponse)
def get_analytics_overview() -> AnalyticsOverviewResponse:
    if app_state.overview is None and not app_state.metrics:
        raise HTTPException(
            status_code=503,
            detail="Data EDA overview.json dan metrics.json belum tersedia di backend/artifacts/.",
        )

    overview = app_state.overview or {
        "total_flows": 0,
        "class_count": 0,
        "label_distribution": [],
    }
    metrics = {
        "macro_f1": float(app_state.metrics.get("macro_f1", 0.0)),
        "weighted_f1": float(app_state.metrics.get("weighted_f1", 0.0)),
        "per_class": app_state.metrics.get(
            "per_class", app_state.metrics.get("per_class_metrics", {})
        ),
    }
    return AnalyticsOverviewResponse(
        total_flows=int(overview.get("total_flows", 0)),
        class_count=int(overview.get("class_count", 0)),
        label_distribution=overview.get("label_distribution", []),
        metrics=metrics,
    )


@app.get("/api/presets", response_model=PresetsResponse)
def get_presets() -> PresetsResponse:
    if not app_state.presets:
        raise HTTPException(
            status_code=503,
            detail="sample_presets.json belum tersedia. Pastikan flowlens_ids_model_package.zip sudah dimuat.",
        )
    return PresetsResponse(presets=app_state.presets)


@app.post("/api/predict", response_model=PredictResponse)
def post_predict(payload: PredictRequest) -> PredictResponse:
    if not payload.features:
        raise HTTPException(status_code=422, detail="Payload features tidak boleh kosong.")
    if not app_state.model_loaded:
        raise HTTPException(
            status_code=503,
            detail=app_state.load_error or "Model package belum dimuat.",
        )
    result = predict_flow(app_state, payload.features)
    return PredictResponse(**result)


@app.get("/api/model-package/download")
def download_model_package() -> FileResponse:
    if not app_state.zip_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"File {app_state.zip_path.name} belum ditemukan di backend/artifacts/.",
        )
    return FileResponse(
        path=app_state.zip_path,
        media_type="application/zip",
        filename=app_state.zip_path.name,
    )
