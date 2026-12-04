"use client";

import { useEffect, useState } from "react";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { FlowSimulator } from "@/components/FlowSimulator";
import { ModelPackageHub } from "@/components/ModelPackageHub";
import { OverviewSection } from "@/components/OverviewSection";
import { TopNav, type WorkspaceTab } from "@/components/TopNav";
import { getAnalyticsOverview, getHealth, getPresets } from "@/lib/api";
import {
  FALLBACK_HEALTH,
  FALLBACK_OVERVIEW,
  FALLBACK_PRESETS,
} from "@/lib/mock";
import type {
  AnalyticsOverviewResponse,
  DataSourceMode,
  FlowPreset,
  HealthResponse,
} from "@/types/api";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [sourceMode, setSourceMode] = useState<DataSourceMode>("fallback");
  const [health, setHealth] = useState<HealthResponse>(FALLBACK_HEALTH);
  const [overview, setOverview] =
    useState<AnalyticsOverviewResponse>(FALLBACK_OVERVIEW);
  const [presets, setPresets] = useState<FlowPreset[]>(FALLBACK_PRESETS);

  useEffect(() => {
    let active = true;

    async function hydrateFromBackend() {
      try {
        const liveHealth = await getHealth();
        if (!active) return;
        setHealth(liveHealth);
        setSourceMode("live");

        const [overviewRes, presetsRes] = await Promise.allSettled([
          getAnalyticsOverview(),
          getPresets(),
        ]);

        if (!active) return;
        if (overviewRes.status === "fulfilled") {
          setOverview(overviewRes.value);
        }
        if (presetsRes.status === "fulfilled" && presetsRes.value.presets.length > 0) {
          setPresets(presetsRes.value.presets);
        }
      } catch {
        if (!active) return;
        setSourceMode("fallback");
        setHealth(FALLBACK_HEALTH);
        setOverview(FALLBACK_OVERVIEW);
        setPresets(FALLBACK_PRESETS);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    hydrateFromBackend();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        health={health}
        sourceMode={sourceMode}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {isLoading ? (
          <div className="rounded-lg border border-[#DFE3EA] bg-white p-8 text-center text-sm text-[#4B5563]">
            Memeriksa koneksi backend FastAPI dan memuat ringkasan analitik...
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <OverviewSection
                health={health}
                sourceMode={sourceMode}
                totalFlows={overview.total_flows}
                classCount={overview.class_count}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === "analytics" && (
              <AnalyticsDashboard overview={overview} sourceMode={sourceMode} />
            )}
            {activeTab === "simulator" && (
              <FlowSimulator
                presets={presets}
                sourceMode={sourceMode}
                modelLoaded={health.model_loaded}
              />
            )}
            {activeTab === "package" && (
              <ModelPackageHub health={health} sourceMode={sourceMode} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
