"use client";

import { useState } from "react";
import { postPredict } from "@/lib/api";
import { FEATURE_CATALOG } from "@/lib/features";
import {
  SIMULATOR_FEATURE_FIELDS,
  simulateFallbackPrediction,
} from "@/lib/mock";
import type {
  DataSourceMode,
  FlowPreset,
  PredictResponse,
} from "@/types/api";

interface FlowSimulatorProps {
  presets: FlowPreset[];
  sourceMode: DataSourceMode;
  modelLoaded: boolean;
  onOpenGuide?: () => void;
}

function buildRandomFeatures(
  presets: FlowPreset[],
  featureKeys: string[]
): Record<string, string> {
  const basePreset =
    presets[Math.floor(Math.random() * presets.length)] ?? presets[0];
  const base = basePreset?.features ?? {};
  const next: Record<string, string> = {};

  for (const key of featureKeys) {
    const val = base[key] ?? 0;
    if (key === "URG Flag Cnt") {
      next[key] = String(val >= 1 ? 1 : 0);
      continue;
    }
    if (key === "Dst Port") {
      const commonPorts = [21, 22, 53, 80, 443, 500, 8080];
      const useBase = Math.random() < 0.75 && val > 0;
      const port = useBase
        ? Math.round(val)
        : commonPorts[Math.floor(Math.random() * commonPorts.length)];
      next[key] = String(Math.max(0, Math.min(65535, port)));
      continue;
    }
    if (val < 0) {
      next[key] = String(val);
      continue;
    }
    if (val === 0) {
      next[key] = "0";
      continue;
    }
    const factor = 0.75 + Math.random() * 0.5; // ±25% realistic jitter
    const jittered = Math.max(0, val * factor);
    const rounded = Number.isInteger(val)
      ? Math.round(jittered)
      : Number(jittered.toFixed(4));
    next[key] = String(rounded);
  }

  return next;
}

export function FlowSimulator({
  presets,
  sourceMode,
  modelLoaded,
  onOpenGuide,
}: FlowSimulatorProps) {
  const initialFeatures = presets[0]?.features ?? {};
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    presets[0]?.id ?? ""
  );
  const activePreset =
    presets.find((p) => p.id === selectedPresetId) ?? presets[0];
  const featureKeys = Object.keys(activePreset?.features ?? {});

  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const key of Object.keys(initialFeatures)) {
      initial[key] = String(initialFeatures[key]);
    }
    return initial;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);

  const applyPreset = (preset: FlowPreset) => {
    setSelectedPresetId(preset.id);
    setErrorMessage(null);
    setResult(null);
    const next: Record<string, string> = {};
    for (const [key, val] of Object.entries(preset.features)) {
      next[key] = String(val);
    }
    setFormValues(next);
  };

  const handleFieldChange = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (errorMessage) setErrorMessage(null);
  };

  const runInference = async (valuesMap: Record<string, string>) => {
    setErrorMessage(null);

    const parsedFeatures: Record<string, number> = {};
    for (const key of featureKeys) {
      const raw = (valuesMap[key] ?? "").trim();
      if (raw === "") {
        setErrorMessage(`Field "${key}" tidak boleh kosong.`);
        return;
      }
      const num = Number(raw);
      if (!Number.isFinite(num)) {
        setErrorMessage(
          `Field "${key}" harus berupa angka valid (bukan NaN atau Infinity).`
        );
        return;
      }
      parsedFeatures[key] = num;
    }

    const mergedFeatures: Record<string, number> = {
      ...(activePreset?.features ?? {}),
      ...parsedFeatures,
    };

    setIsLoading(true);
    try {
      if (sourceMode === "live" && modelLoaded) {
        const prediction = await postPredict({ features: mergedFeatures });
        setResult(prediction);
        setUsedFallback(false);
      } else {
        const fallback = simulateFallbackPrediction(mergedFeatures);
        setResult(fallback);
        setUsedFallback(true);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Gagal menjalankan inferensi API: ${err.message}`
          : "Gagal menghubungi endpoint /api/predict."
      );
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRandomizeOnly = () => {
    const next = buildRandomFeatures(presets, featureKeys);
    setSelectedPresetId("");
    setFormValues(next);
    setErrorMessage(null);
    setResult(null);
  };

  const handleRandomizeAndRun = async () => {
    const next = buildRandomFeatures(presets, featureKeys);
    setSelectedPresetId("");
    setFormValues(next);
    await runInference(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runInference(formValues);
  };

  const isBenign = result?.predicted_label.toLowerCase() === "benign";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <form
        id="flow-simulator-form"
        onSubmit={handleSubmit}
        className="rounded-lg border border-[#DFE3EA] bg-white p-6"
      >
        <div className="border-b border-[#DFE3EA] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                Parameter Network Flow
              </h2>
              <p className="mt-0.5 text-sm text-[#6B7280]">
                Pilih preset contoh atau ubah angka di bawah. Setiap kolom sudah
                dilengkapi nama dan penjelasan singkat dalam bahasa awam.
              </p>
            </div>
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-xs font-medium text-[#0F52BA] hover:underline"
              >
                Lihat Panduan 20 Fitur
              </button>
            )}
          </div>

          <div className="mt-4 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs font-semibold text-[#1E3A8A]">
                  Tes Cepat Tanpa Isi Manual
                </div>
                <p className="text-xs text-[#1E40AF]">
                  Isi otomatis 20 parameter dengan nilai trafik acak yang
                  realistis, lalu lihat hasil deteksi model.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleRandomizeAndRun}
                  className="rounded-md bg-[#0F52BA] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0C4196] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Memproses..." : "Acak Nilai & Uji Sekarang"}
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleRandomizeOnly}
                  className="rounded-md border border-[#DFE3EA] bg-white px-3 py-2 text-xs font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Acak Saja
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-md border border-[#0F52BA] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F52BA] transition-colors hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Jalankan Klasifikasi
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {presets.map((preset) => {
              const active = preset.id === selectedPresetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#0F52BA] bg-[#EFF6FF] text-[#0F52BA]"
                      : "border-[#DFE3EA] bg-[#F9FAFB] text-[#4B5563] hover:bg-white hover:text-[#111827]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {featureKeys.map((key) => {
            const info = FEATURE_CATALOG[key];
            const fallbackMeta = SIMULATOR_FEATURE_FIELDS.find(
              (f) => f.key === key
            );
            const unit = info?.unit ?? fallbackMeta?.unit;
            const hint = info?.shortHint ?? fallbackMeta?.hint;
            return (
              <label key={key} className="block space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[#111827]">
                    {info ? info.friendlyName : key}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#6B7280]">
                    {key}
                    {unit ? ` · ${unit}` : ""}
                  </span>
                </div>
                <input
                  type="number"
                  step="any"
                  value={formValues[key] ?? ""}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  placeholder="0"
                  className="font-mono-tabular w-full rounded-md border border-[#DFE3EA] bg-[#F9FAFB] px-3 py-2 text-sm text-[#111827] focus:border-[#0F52BA] focus:bg-white focus:outline-none"
                />
                {hint && (
                  <span className="block text-[11px] leading-snug text-[#6B7280]">
                    {hint}
                  </span>
                )}
              </label>
            );
          })}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-[#FECACA] bg-[#FEE2E2] px-3.5 py-2.5 text-sm text-[#B91C1C]"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#DFE3EA] pt-4">
          <span className="text-xs text-[#6B7280]">
            {sourceMode === "live" && modelLoaded
              ? "Inferensi akan dikirim ke POST /api/predict"
              : "Backend/model belum aktif — menggunakan simulasi fallback lokal"}
          </span>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-[#0F52BA] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C4196] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Memproses..." : "Jalankan Klasifikasi"}
          </button>
        </div>
      </form>

      <aside className="rounded-lg border border-[#DFE3EA] bg-white p-6 lg:sticky lg:top-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Hasil Klasifikasi Flow
            </h3>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Keputusan model, tingkat keyakinan, dan probabilitas kelas.
            </p>
          </div>
          <button
            type="submit"
            form="flow-simulator-form"
            disabled={isLoading}
            className="shrink-0 rounded-md bg-[#0F52BA] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0C4196] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Memproses..." : "Jalankan Klasifikasi"}
          </button>
        </div>

        {isLoading ? (
          <div className="mt-6 rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-6 text-center text-sm text-[#4B5563]">
            Mengirim vektor fitur ke layanan inferensi...
          </div>
        ) : !result ? (
          <div className="mt-6 rounded-md border border-dashed border-[#DFE3EA] bg-[#F9FAFB] p-6 text-center text-sm text-[#6B7280]">
            Belum ada hasil prediksi. Pilih preset atau isi parameter di sebelah
            kiri, lalu klik <strong>Jalankan Klasifikasi</strong>.
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {usedFallback && (
              <div className="rounded-md border border-[#FDE68A] bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E]">
                Hasil simulasi heuristik lokal (Fallback). Hubungkan backend
                FastAPI untuk inferensi model asli.
              </div>
            )}

            <div
              className={`rounded-md border p-4 ${
                isBenign
                  ? "border-[#BBF7D0] bg-[#DCFCE7]"
                  : "border-[#FECACA] bg-[#FEE2E2]"
              }`}
            >
              <div className="text-xs font-medium uppercase tracking-wider text-[#4B5563]">
                Predicted Class
              </div>
              <div
                className={`mt-1 text-xl font-bold ${
                  isBenign ? "text-[#15803D]" : "text-[#B91C1C]"
                }`}
              >
                {result.predicted_label}
              </div>
              <div className="font-mono-tabular mt-2 flex gap-4 text-xs text-[#111827]">
                <span>
                  Confidence: {(result.confidence * 100).toFixed(2)}%
                </span>
                <span>Latency: {result.inference_ms.toFixed(2)} ms</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Probabilitas Kelas
              </h4>
              {result.probabilities.map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#111827]">
                      {item.label}
                    </span>
                    <span className="font-mono-tabular text-[#4B5563]">
                      {(item.probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded bg-[#F4F5F7]">
                    <div
                      className={`h-full rounded ${
                        item.label.toLowerCase() === "benign"
                          ? "bg-[#15803D]"
                          : "bg-[#0F52BA]"
                      }`}
                      style={{
                        width: `${Math.max(item.probability * 100, 1)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
