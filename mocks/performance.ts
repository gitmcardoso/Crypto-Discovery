import type {
  AccuracyPoint,
  AgentPerformance,
  CalibrationBucket,
  FalsePositiveCause,
  HypothesisPoint,
  PerformanceSummary,
  SimulationRun,
} from "@/types";

export const MOCK_PERFORMANCE_SUMMARY: PerformanceSummary = {
  totalDiscoveries: 612,
  confirmed: 248,
  falsePositives: 197,
  inconclusive: 167,
  avgLeadTimeHours: 5.4,
  calibrationError: 0.072,
};

export const MOCK_ACCURACY: AccuracyPoint[] = [
  { month: "Jul", precision: 0.31, recall: 0.42 },
  { month: "Aug", precision: 0.34, recall: 0.45 },
  { month: "Sep", precision: 0.36, recall: 0.47 },
  { month: "Oct", precision: 0.39, recall: 0.5 },
  { month: "Nov", precision: 0.43, recall: 0.52 },
  { month: "Dec", precision: 0.46, recall: 0.55 },
];

export const MOCK_AGENT_PERFORMANCE: AgentPerformance[] = [
  { agentId: "discovery-scanner", precision: 0.41, calibration: 0.88, reports: 612 },
  { agentId: "technical-analyst", precision: 0.44, calibration: 0.81, reports: 588 },
  { agentId: "market-researcher", precision: 0.52, calibration: 0.84, reports: 541 },
  { agentId: "risk-analyst", precision: 0.58, calibration: 0.9, reports: 560 },
  { agentId: "skeptic", precision: 0.61, calibration: 0.86, reports: 497 },
  { agentId: "orchestrator", precision: 0.47, calibration: 0.93, reports: 612 },
];

export const MOCK_CALIBRATION: CalibrationBucket[] = [
  { bucket: "0–20%", predicted: 0.1, observed: 0.14, count: 58 },
  { bucket: "20–40%", predicted: 0.3, observed: 0.27, count: 131 },
  { bucket: "40–60%", predicted: 0.5, observed: 0.43, count: 204 },
  { bucket: "60–80%", predicted: 0.7, observed: 0.62, count: 162 },
  { bucket: "80–100%", predicted: 0.9, observed: 0.79, count: 57 },
];

export const MOCK_HYPOTHESES: HypothesisPoint[] = [
  { month: "Jul", confirmed: 28, falsePositive: 41, inconclusive: 24 },
  { month: "Aug", confirmed: 34, falsePositive: 38, inconclusive: 27 },
  { month: "Sep", confirmed: 39, falsePositive: 35, inconclusive: 29 },
  { month: "Oct", confirmed: 44, falsePositive: 31, inconclusive: 30 },
  { month: "Nov", confirmed: 49, falsePositive: 28, inconclusive: 29 },
  { month: "Dec", confirmed: 54, falsePositive: 24, inconclusive: 28 },
];

export const MOCK_FALSE_POSITIVE_CAUSES: FalsePositiveCause[] = [
  { cause: "Market-wide move", count: 61 },
  { cause: "Single-venue volume", count: 44 },
  { cause: "Stale catalyst", count: 33 },
  { cause: "Data artifact", count: 29 },
  { cause: "Thin liquidity spike", count: 30 },
];

export const MOCK_SIMULATIONS: SimulationRun[] = [
  { id: "sim-07", name: "Baseline thresholds v3", period: "Nov 1 – Nov 30", hypotheses: 106, confirmed: 49, hitRate: 0.46, medianLeadHours: 5.1 },
  { id: "sim-06", name: "Skeptic weight ×1.5", period: "Nov 1 – Nov 30", hypotheses: 88, confirmed: 46, hitRate: 0.52, medianLeadHours: 4.4 },
  { id: "sim-05", name: "Liquidity floor $50K", period: "Oct 1 – Oct 31", hypotheses: 71, confirmed: 36, hitRate: 0.51, medianLeadHours: 5.8 },
  { id: "sim-04", name: "Baseline thresholds v2", period: "Oct 1 – Oct 31", hypotheses: 105, confirmed: 44, hitRate: 0.42, medianLeadHours: 6.0 },
];
