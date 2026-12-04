import type {
  AnalyticsOverviewResponse,
  FlowPreset,
  HealthResponse,
  PredictResponse,
} from "@/types/api";

export const FALLBACK_HEALTH: HealthResponse = {
  status: "offline (fallback)",
  model_loaded: false,
  model_name: "FlowLens IDS - HistGradientBoosting (Full Dataset)",
  feature_count: 78,
};

export const FALLBACK_OVERVIEW: AnalyticsOverviewResponse = {
  total_flows: 16234946,
  class_count: 15,
  label_distribution: [
    { label: "Benign", total_flows: 13484705, pct_flows: 83.07 },
    { label: "DDOS attack-HOIC", total_flows: 686012, pct_flows: 4.23 },
    { label: "DDoS attacks-LOIC-HTTP", total_flows: 576191, pct_flows: 3.55 },
    { label: "DoS attacks-Hulk", total_flows: 461912, pct_flows: 2.85 },
    { label: "Bot", total_flows: 286191, pct_flows: 1.76 },
    { label: "FTP-BruteForce", total_flows: 193360, pct_flows: 1.19 },
    { label: "SSH-Bruteforce", total_flows: 187589, pct_flows: 1.16 },
    { label: "Infilteration", total_flows: 161934, pct_flows: 1.0 },
    { label: "DoS attacks-SlowHTTPTest", total_flows: 139890, pct_flows: 0.86 },
    { label: "DoS attacks-GoldenEye", total_flows: 41508, pct_flows: 0.26 },
    { label: "DoS attacks-Slowloris", total_flows: 10990, pct_flows: 0.07 },
    { label: "DDOS attack-LOIC-UDP", total_flows: 1730, pct_flows: 0.01 },
    { label: "Brute Force -Web", total_flows: 611, pct_flows: 0.0 },
    { label: "Brute Force -XSS", total_flows: 230, pct_flows: 0.0 },
    { label: "SQL Injection", total_flows: 87, pct_flows: 0.0 },
  ],
  metrics: {
    macro_f1: 0.0,
    weighted_f1: 0.0,
    per_class: {},
  },
};

export const FALLBACK_PRESETS: FlowPreset[] = [
  {
    id: "benign_https",
    label: "Benign (HTTPS)",
    features: {
      "Dst Port": 443.0,
      Protocol: 6.0,
      "Flow Duration": 36022.0,
      "Tot Fwd Pkts": 8.0,
      "Tot Bwd Pkts": 6.0,
      "TotLen Fwd Pkts": 512.0,
      "TotLen Bwd Pkts": 3420.0,
      "Flow Byts/s": 109155.5,
      "Flow Pkts/s": 388.65,
      "Pkt Len Mean": 262.13,
      "SYN Flag Cnt": 1.0,
      "ACK Flag Cnt": 1.0,
    },
  },
  {
    id: "ddos_hoic",
    label: "DDOS attack-HOIC",
    features: {
      "Dst Port": 80.0,
      Protocol: 6.0,
      "Flow Duration": 1452.0,
      "Tot Fwd Pkts": 4.0,
      "Tot Bwd Pkts": 4.0,
      "TotLen Fwd Pkts": 292.0,
      "TotLen Bwd Pkts": 935.0,
      "Flow Byts/s": 845041.3,
      "Flow Pkts/s": 5509.64,
      "Pkt Len Mean": 136.33,
      "SYN Flag Cnt": 1.0,
      "ACK Flag Cnt": 1.0,
    },
  },
  {
    id: "ssh_bruteforce",
    label: "SSH-Bruteforce",
    features: {
      "Dst Port": 22.0,
      Protocol: 6.0,
      "Flow Duration": 389120.0,
      "Tot Fwd Pkts": 22.0,
      "Tot Bwd Pkts": 20.0,
      "TotLen Fwd Pkts": 1912.0,
      "TotLen Bwd Pkts": 2665.0,
      "Flow Byts/s": 11762.44,
      "Flow Pkts/s": 107.94,
      "Pkt Len Mean": 106.44,
      "SYN Flag Cnt": 1.0,
      "ACK Flag Cnt": 1.0,
    },
  },
];

export const SIMULATOR_FEATURE_FIELDS: {
  key: string;
  unit: string;
  hint: string;
}[] = [
  { key: "Dst Port", unit: "port", hint: "0 – 65535 (e.g. 443, 80, 22)" },
  { key: "Protocol", unit: "IANA", hint: "6 = TCP, 17 = UDP, 0 = HOPOPT" },
  { key: "Flow Duration", unit: "µs", hint: "Durasi flow dalam mikrodetik" },
  { key: "Tot Fwd Pkts", unit: "pkts", hint: "Total paket arah forward" },
  { key: "Tot Bwd Pkts", unit: "pkts", hint: "Total paket arah backward" },
  { key: "TotLen Fwd Pkts", unit: "bytes", hint: "Total ukuran payload forward" },
  { key: "TotLen Bwd Pkts", unit: "bytes", hint: "Total ukuran payload backward" },
  { key: "Flow Byts/s", unit: "B/s", hint: "Laju byte per detik" },
  { key: "Flow Pkts/s", unit: "pkt/s", hint: "Laju paket per detik" },
  { key: "Pkt Len Mean", unit: "bytes", hint: "Rata-rata panjang paket" },
  { key: "SYN Flag Cnt", unit: "count", hint: "Jumlah flag SYN (0 atau >=1)" },
  { key: "ACK Flag Cnt", unit: "count", hint: "Jumlah flag ACK (0 atau >=1)" },
];

export function simulateFallbackPrediction(
  features: Record<string, number>
): PredictResponse {
  const port = features["Dst Port"] ?? 0;
  const pktRate = features["Flow Pkts/s"] ?? 0;

  if (port === 22 && (features["Tot Fwd Pkts"] ?? 0) >= 15) {
    return {
      predicted_label: "SSH-Bruteforce",
      confidence: 0.91,
      inference_ms: 0.42,
      probabilities: [
        { label: "SSH-Bruteforce", probability: 0.91 },
        { label: "Benign", probability: 0.06 },
        { label: "FTP-BruteForce", probability: 0.03 },
      ],
    };
  }

  if ((port === 80 || port === 8080) && pktRate > 2000) {
    return {
      predicted_label: "DDOS attack-HOIC",
      confidence: 0.94,
      inference_ms: 0.38,
      probabilities: [
        { label: "DDOS attack-HOIC", probability: 0.94 },
        { label: "DDoS attacks-LOIC-HTTP", probability: 0.04 },
        { label: "Benign", probability: 0.02 },
      ],
    };
  }

  return {
    predicted_label: "Benign",
    confidence: 0.96,
    inference_ms: 0.35,
    probabilities: [
      { label: "Benign", probability: 0.96 },
      { label: "Infilteration", probability: 0.03 },
      { label: "Bot", probability: 0.01 },
    ],
  };
}
