import type {
  AnalyticsOverviewResponse,
  HealthResponse,
  PredictRequest,
  PredictResponse,
  PresetsResponse,
} from "@/types/api";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (body?.detail) {
        detail = String(body.detail);
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(detail);
  }

  return response.json() as Promise<T>;
}

export function getHealth(): Promise<HealthResponse> {
  return fetchJson<HealthResponse>("/api/health");
}

export function getAnalyticsOverview(): Promise<AnalyticsOverviewResponse> {
  return fetchJson<AnalyticsOverviewResponse>("/api/analytics/overview");
}

export function getPresets(): Promise<PresetsResponse> {
  return fetchJson<PresetsResponse>("/api/presets");
}

export function postPredict(payload: PredictRequest): Promise<PredictResponse> {
  return fetchJson<PredictResponse>("/api/predict", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getModelPackageDownloadUrl(): string {
  return `${API_BASE_URL}/api/model-package/download`;
}
