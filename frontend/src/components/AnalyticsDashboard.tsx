"use client";

import { useState } from "react";
import type { AnalyticsOverviewResponse, DataSourceMode } from "@/types/api";

interface AnalyticsDashboardProps {
  overview: AnalyticsOverviewResponse;
  sourceMode: DataSourceMode;
}

export function AnalyticsDashboard({
  overview,
  sourceMode,
}: AnalyticsDashboardProps) {
  const [scaleMode, setScaleMode] = useState<"linear" | "log">("log");

  const maxFlows = Math.max(
    ...overview.label_distribution.map((item) => item.total_flows),
    1
  );
  const perClassEntries = Object.entries(overview.metrics.per_class || {});

  const computeBarWidth = (count: number) => {
    if (count <= 0) return 0;
    if (scaleMode === "linear") {
      return Math.max((count / maxFlows) * 100, 0.5);
    }
    const logVal = Math.log10(count + 1);
    const logMax = Math.log10(maxFlows + 1);
    return Math.max((logVal / logMax) * 100, 2);
  };

  return (
    <div className="space-y-6">
      {sourceMode === "fallback" && (
        <div className="rounded-md border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-sm text-[#92400E]">
          Menampilkan data referensi fallback CSE-CIC-IDS2018 karena backend
          FastAPI belum aktif. Metrik evaluasi model akan terisi otomatis
          setelah <code className="font-mono-tabular">metrics.json</code> dimuat
          oleh backend.
        </div>
      )}

      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-[#DFE3EA] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              Seberapa timpang distribusi {overview.total_flows.toLocaleString("en-US")}{" "}
              network flow di {overview.class_count} kelas?
            </h2>
            <p className="mt-0.5 text-sm text-[#6B7280]">
              Gunakan skala logaritmik untuk membandingkan kelas minoritas
              (seperti SQL Injection &amp; XSS) terhadap kelas mayoritas Benign.
            </p>
          </div>
          <div className="inline-flex rounded-md border border-[#DFE3EA] bg-[#F9FAFB] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScaleMode("log")}
              className={`rounded px-3 py-1 font-medium transition-colors ${
                scaleMode === "log"
                  ? "bg-white text-[#111827] shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              Skala Log10
            </button>
            <button
              type="button"
              onClick={() => setScaleMode("linear")}
              className={`rounded px-3 py-1 font-medium transition-colors ${
                scaleMode === "linear"
                  ? "bg-white text-[#111827] shadow-xs"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              Skala Linear
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {overview.label_distribution.map((item) => {
            const isBenign = item.label.toLowerCase() === "benign";
            const widthPct = computeBarWidth(item.total_flows);
            return (
              <div
                key={item.label}
                className="grid grid-cols-1 gap-1.5 sm:grid-cols-[210px_1fr_140px] sm:items-center sm:gap-4"
              >
                <span className="truncate text-sm font-medium text-[#111827]">
                  {item.label}
                </span>
                <div className="h-5 w-full overflow-hidden rounded bg-[#F4F5F7]">
                  <div
                    className={`h-full rounded transition-all ${
                      isBenign ? "bg-[#0F52BA]" : "bg-[#B91C1C]"
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-right text-xs text-[#4B5563]">
                  {item.total_flows.toLocaleString("en-US")} (
                  {item.pct_flows.toFixed(2)}%)
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-lg border border-[#DFE3EA] bg-white p-6">
        <div className="flex flex-col gap-2 border-b border-[#DFE3EA] pb-4 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[#111827]">
              Evaluasi Klasifikasi Per Kelas (metrics.json)
            </h3>
            <p className="text-sm text-[#6B7280]">
              Precision, Recall, dan F1-Score hasil evaluasi model pada data uji.
            </p>
          </div>
          <div className="flex gap-4 font-mono-tabular text-xs text-[#111827]">
            <span>
              Macro F1:{" "}
              <strong>{overview.metrics.macro_f1.toFixed(4)}</strong>
            </span>
            <span>
              Weighted F1:{" "}
              <strong>{overview.metrics.weighted_f1.toFixed(4)}</strong>
            </span>
          </div>
        </div>

        {perClassEntries.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#6B7280]">
            Belum ada metrik per-kelas yang dimuat. Jalankan backend FastAPI
            dengan{" "}
            <code className="font-mono-tabular text-[#111827]">
              flowlens_ids_model_package.zip
            </code>{" "}
            di <code className="font-mono-tabular">backend/artifacts/</code>{" "}
            untuk menampilkan skor evaluasi asli.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFE3EA] bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  <th className="px-3 py-2.5">Kelas</th>
                  <th className="px-3 py-2.5 text-right">Precision</th>
                  <th className="px-3 py-2.5 text-right">Recall</th>
                  <th className="px-3 py-2.5 text-right">F1-Score</th>
                  <th className="px-3 py-2.5 text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFE3EA]">
                {perClassEntries.map(([label, m]) => (
                  <tr key={label} className="hover:bg-[#F9FAFB]">
                    <td className="px-3 py-2 font-medium text-[#111827]">
                      {label}
                    </td>
                    <td className="font-mono-tabular px-3 py-2 text-right text-[#4B5563]">
                      {m.precision.toFixed(4)}
                    </td>
                    <td className="font-mono-tabular px-3 py-2 text-right text-[#4B5563]">
                      {m.recall.toFixed(4)}
                    </td>
                    <td className="font-mono-tabular px-3 py-2 text-right font-medium text-[#111827]">
                      {m.f1_score.toFixed(4)}
                    </td>
                    <td className="font-mono-tabular px-3 py-2 text-right text-[#4B5563]">
                      {m.support.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
