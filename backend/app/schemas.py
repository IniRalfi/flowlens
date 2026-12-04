from typing import Dict, List
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_name: str
    feature_count: int


class LabelDistributionItem(BaseModel):
    label: str
    total_flows: int
    pct_flows: float


class PerClassMetric(BaseModel):
    precision: float
    recall: float
    f1_score: float
    support: int


class MetricsSummary(BaseModel):
    macro_f1: float
    weighted_f1: float
    per_class: Dict[str, PerClassMetric] = Field(default_factory=dict)


class AnalyticsOverviewResponse(BaseModel):
    total_flows: int
    class_count: int
    label_distribution: List[LabelDistributionItem]
    metrics: MetricsSummary


class FlowPreset(BaseModel):
    id: str
    label: str
    features: Dict[str, float]


class PresetsResponse(BaseModel):
    presets: List[FlowPreset]


class PredictRequest(BaseModel):
    features: Dict[str, float]


class ClassProbability(BaseModel):
    label: str
    probability: float


class PredictResponse(BaseModel):
    predicted_label: str
    confidence: float
    inference_ms: float
    probabilities: List[ClassProbability]
