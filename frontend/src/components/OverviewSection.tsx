"use client";

import type { DataSourceMode, HealthResponse } from "@/types/api";

interface OverviewSectionProps {
  health: HealthResponse;
  sourceMode: DataSourceMode;
  totalFlows: number;
  classCount: number;
  onNavigate: (tab: "analytics" | "simulator" | "package") => void;
}

const PIPELINE_STAGES = [
  {
    step: "01",
    title: "Ingestion & Parquet Standardization",
    owner: "Rafli Pratama",
    environment: "Google Colab · PySpark",
    summary:
      "Menyeragamkan 10 file CSV multi-tanggal (termasuk kolom ekstra pada 02-20-2018.csv), menghapus header duplikat, dan menormalkan nilai Infinity/NaN ke format Parquet terpartisi.",
  },
  {
    step: "02",
    title: "Exploratory Data Analysis",
    owner: "Iqlima",
    environment: "Google Colab · PySpark",
    summary:
      "Memetakan ketimpangan distribusi 15 kelas trafik, kelengkapan fitur (Timestamp 100% kosong setelah cast numerik), dan statistik fitur per kelas ke JSON/CSV.",
  },
  {
    step: "03",
    title: "Intrusion Model Training & Packaging",
    owner: "Radika",
    environment: "Google Colab · Scikit-Learn",
    summary:
      "Melatih model klasifikasi pada seluruh dataset Parquet (78 fitur tanpa Timestamp & source_file) dan mengemas model.joblib beserta skema & metrik ke zip.",
  },
  {
    step: "04",
    title: "FastAPI Inference & Web Portal",
    owner: "Rafli Pratama",
    environment: "FastAPI + Next.js App Router",
    summary:
      "Memuat paket model saat startup untuk melayani analitik distribusi kelas, simulasi prediksi single-flow, dan unduhan paket model.",
  },
];

export function OverviewSection({
  health,
  sourceMode,
  totalFlows,
  classCount,
  onNavigate,
}: OverviewSectionProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
              Deteksi Intrusi Trafik Jaringan Skala Besar (CSE-CIC-IDS2018)
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              FlowLens IDS adalah portal analitik dan simulasi klasifikasi untuk
              Tugas Besar Analisis Big Data Kelompok 10. Seluruh pemrosesan
              dataset dan pelatihan model dilakukan secara luring di Google
              Colab, lalu hasilnya disajikan melalui layanan inferensi FastAPI
              tanpa melatih ulang model di browser.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate("simulator")}
                className="rounded-md bg-[#0F52BA] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C4196]"
              >
                Buka ML Flow Simulator
              </button>
              <button
                type="button"
                onClick={() => onNavigate("analytics")}
                className="rounded-md border border-[#DFE3EA] bg-white px-4 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB]"
              >
                Lihat Distribusi 15 Kelas
              </button>
            </div>
          </div>

          <div className="rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Status Layanan Backend
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4B5563]">Koneksi</dt>
                <dd className="font-mono-tabular font-medium text-[#111827]">
                  {sourceMode === "live" ? "FastAPI Live" : "Fallback (Offline)"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4B5563]">Model Aktif</dt>
                <dd className="font-mono-tabular text-right text-xs font-medium text-[#111827]">
                  {health.model_name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4B5563]">Total Flow Dataset</dt>
                <dd className="font-mono-tabular font-medium text-[#111827]">
                  {totalFlows.toLocaleString("en-US")}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4B5563]">Kelas / Fitur</dt>
                <dd className="font-mono-tabular font-medium text-[#111827]">
                  {classCount} kelas · {health.feature_count} fitur
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#111827]">
            Alur Kerja End-to-End (4 Tahap)
          </h3>
          <p className="text-sm text-[#6B7280]">
            Pembagian tanggung jawab Kelompok 10 dari data mentah hingga layanan
            web.
          </p>
        </div>

        <div className="divide-y divide-[#DFE3EA] rounded-lg border border-[#DFE3EA] bg-white">
          {PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.step}
              className="grid gap-3 p-5 sm:grid-cols-[56px_1fr_200px] sm:items-start"
            >
              <span className="font-mono-tabular text-sm font-semibold text-[#0F52BA]">
                {stage.step}
              </span>
              <div>
                <h4 className="text-sm font-semibold text-[#111827]">
                  {stage.title}
                </h4>
                <p className="mt-1 text-sm text-[#4B5563]">{stage.summary}</p>
              </div>
              <div className="text-xs text-[#6B7280] sm:text-right">
                <div className="font-medium text-[#111827]">{stage.owner}</div>
                <div className="mt-0.5">{stage.environment}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
