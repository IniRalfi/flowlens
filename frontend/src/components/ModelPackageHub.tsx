"use client";

import { getModelPackageDownloadUrl } from "@/lib/api";
import type { DataSourceMode, HealthResponse } from "@/types/api";

interface ModelPackageHubProps {
  health: HealthResponse;
  sourceMode: DataSourceMode;
}

const PACKAGE_CONTENTS = [
  {
    file: "model_pipeline.joblib",
    role: "Pipeline model klasifikasi terlatih (LightGBM Multi-Class Intrusion Detector) beserta preprocessor.",
  },
  {
    file: "feature_schema.json",
    role: "Skema fitur numerik CSE-CIC-IDS2018 beserta tipe dan statistik (median/min/max).",
  },
  {
    file: "label_mapping.json",
    role: "Pemetaan indeks kelas model ke 15 label trafik jaringan.",
  },
  {
    file: "metrics.json",
    role: "Skor accuracy, macro_f1, weighted_f1, dan metrik precision/recall/f1 per kelas.",
  },
  {
    file: "sample_presets.json",
    role: "Sampel flow representatif untuk pengisian cepat pada ML Flow Simulator.",
  },
];

export function ModelPackageHub({ health, sourceMode }: ModelPackageHubProps) {
  const canDownload = sourceMode === "live" && health.model_loaded;

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <div className="flex flex-col gap-4 border-b border-[#DFE3EA] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              ids2018_model_package.zip
            </h2>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Bundel artefak model siap-pakai hasil pelatihan Google Colab
              untuk inferensi dan reproduktibilitas.
            </p>
          </div>

          {canDownload ? (
            <a
              href={getModelPackageDownloadUrl()}
              download="ids2018_model_package.zip"
              className="inline-flex items-center justify-center rounded-md bg-[#0F52BA] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C4196]"
            >
              Unduh Model Package (.zip)
            </a>
          ) : (
            <span className="inline-flex items-center rounded-md border border-[#DFE3EA] bg-[#F9FAFB] px-3.5 py-2 text-xs font-medium text-[#6B7280]">
              Unduhan aktif setelah backend memuat zip
            </span>
          )}
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3.5">
            <dt className="text-xs text-[#6B7280]">Model</dt>
            <dd className="mt-1 text-sm font-semibold text-[#111827]">
              {health.model_name}
            </dd>
          </div>
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3.5">
            <dt className="text-xs text-[#6B7280]">Jumlah Fitur Input</dt>
            <dd className="font-mono-tabular mt-1 text-sm font-semibold text-[#111827]">
              {health.feature_count} fitur numerik
            </dd>
          </div>
          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-3.5">
            <dt className="text-xs text-[#6B7280]">Endpoint Unduhan</dt>
            <dd className="font-mono-tabular mt-1 text-xs font-medium text-[#111827]">
              GET /api/model-package/download
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <h3 className="text-base font-semibold text-[#111827]">
          Manifest Isi Paket
        </h3>
        <div className="mt-4 divide-y divide-[#DFE3EA] rounded-md border border-[#DFE3EA]">
          {PACKAGE_CONTENTS.map((item) => (
            <div
              key={item.file}
              className="grid gap-2 px-4 py-3 sm:grid-cols-[220px_1fr] sm:items-center"
            >
              <code className="font-mono-tabular text-xs font-semibold text-[#0F52BA]">
                {item.file}
              </code>
              <span className="text-sm text-[#4B5563]">{item.role}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
