export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_name: string;
  feature_count: number;
}

export interface LabelDistributionItem {
  label: string;
  total_flows: number;
  pct_flows: number;
}

export interface PerClassMetric {
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface AnalyticsOverviewResponse {
  total_flows: number;
  class_count: number;
  label_distribution: LabelDistributionItem[];
  metrics: {
    macro_f1: number;
    weighted_f1: number;
    per_class: Record<string, PerClassMetric>;
  };
}

export interface FlowPreset {
  id: string;
  label: string;
  features: Record<string, number>;
}

export interface PresetsResponse {
  presets: FlowPreset[];
}

export interface PredictRequest {
  features: Record<string, number>;
}

export interface ClassProbability {
  label: string;
  probability: number;
}

export interface PredictResponse {
  predicted_label: string;
  confidence: number;
  inference_ms: number;
  probabilities: ClassProbability[];
}

export type DataSourceMode = "live" | "fallback";
