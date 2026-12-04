# DESIGN.md — FlowLens IDS

## 1. Product Identity & Theme Decision
- **Product:** FlowLens IDS — Network Flow Analytics, Intrusion Classification Simulator & Model Package Hub (CSE-CIC-IDS2018, 16.2M+ flows, 15 classes, 78 features).
- **Theme:** Fixed **Light** analytical workbench (`#F4F5F7` canvas, `#FFFFFF` solid surfaces, `1px solid #DFE3EA` borders). Chosen for high-density tabular/chart legibility in academic & security-operations review without "cyberpunk dark" clichés.

## 2. Color Tokens (3 Core + 1 Accent)
- **Canvas:** `#F4F5F7`
- **Surface:** `#FFFFFF` (subtle tinted surface `#F9FAFB` for table headers/inputs)
- **Border:** `#DFE3EA`
- **Ink Primary:** `#111827` | **Ink Secondary:** `#4B5563` | **Ink Muted:** `#6B7280`
- **Deliberate Accent (1 only):** `#0F52BA` (Cobalt) — reserved for primary CTA buttons, active navigation marker, and primary interactive focus.
- **Semantic Status (state-only):**
  - Benign / Healthy: `#15803D` (bg `#DCFCE7`)
  - Intrusion / Error: `#B91C1C` (bg `#FEE2E2`)
  - Fallback / Offline Notice: `#B45309` (bg `#FEF3C7`)

## 3. Typography
- **UI & Headings:** `Plus Jakarta Sans` (clean institutional hierarchy, tight tracking on headings).
- **Telemetry & Identifiers:** `JetBrains Mono` with `tabular-nums` for flow counts, ports, F1 scores, probabilities, and inference latency (`ms`).

## 4. Layout, Rhythm & Motion Dials
- **RHYTHM = 2:** Each view is organized around the primary decision on that screen:
  1. **Overview & Pipeline:** Architecture flow (Spark → Parquet → Model → FastAPI) + live backend health status.
  2. **Analytics Dashboard:** Class imbalance & 15-class distribution chart ("How imbalanced are the 16.2M network flows across 15 classes?") + per-class precision/recall/F1 table.
  3. **ML Flow Simulator:** Split workbench — left: preset selector & validated numeric feature inputs; right: classification verdict, confidence, inference latency, and ranked class probabilities.
  4. **Model Package Hub:** Artifact manifest (`model.joblib`, `feature_schema.json`, `label_mapping.json`, `metrics.json`, `sample_presets.json`) + direct zip download.
- **MOTION = 1:** Subtle 150ms color/border hover transitions only. Zero endless pulses, zero floating cards, zero decorative glows.
- **Data Honesty:** When the FastAPI backend is unreachable, fallback data from `lib/mock.ts` is visibly labeled `Fallback / Mock Data (Backend Offline)`.
