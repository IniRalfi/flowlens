"use client";

import type { DataSourceMode, HealthResponse } from "@/types/api";

export type WorkspaceTab =
  | "overview"
  | "analytics"
  | "simulator"
  | "guide"
  | "package";

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  health: HealthResponse;
  sourceMode: DataSourceMode;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: "overview", label: "Overview & Pipeline" },
  { id: "analytics", label: "Analytics Dashboard" },
  { id: "simulator", label: "ML Flow Simulator" },
  { id: "guide", label: "Panduan Fitur" },
  { id: "package", label: "Model Package Hub" },
];

export function TopNav({
  activeTab,
  onSelectTab,
  health,
  sourceMode,
}: TopNavProps) {
  const isModelReady = sourceMode === "live" && health.model_loaded;

  return (
    <header className="border-b border-[#DFE3EA] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#111827]">
              FlowLens IDS
            </h1>
            <p className="text-xs text-[#6B7280]">
              CSE-CIC-IDS2018 Network Flow Telemetry &amp; Intrusion Classifier
            </p>
          </div>
        </div>

        <nav
          aria-label="Primary sections"
          className="flex flex-wrap items-center gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#0F52BA] text-white"
                    : "text-[#4B5563] hover:bg-[#F4F5F7] hover:text-[#111827]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-medium ${
              isModelReady
                ? "border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]"
                : sourceMode === "live"
                  ? "border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
                  : "border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                isModelReady
                  ? "bg-[#15803D]"
                  : sourceMode === "live"
                    ? "bg-[#B45309]"
                    : "bg-[#B91C1C]"
              }`}
            />
            {isModelReady
              ? "API Online · Model Loaded"
              : sourceMode === "live"
                ? "API Online · Model Missing"
                : "API Offline · Fallback Mode"}
          </span>
        </div>
      </div>
    </header>
  );
}
