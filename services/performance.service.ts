import { request } from "@/services/client";
import {
  MOCK_ACCURACY,
  MOCK_AGENT_PERFORMANCE,
  MOCK_CALIBRATION,
  MOCK_FALSE_POSITIVE_CAUSES,
  MOCK_HYPOTHESES,
  MOCK_PERFORMANCE_SUMMARY,
  MOCK_SIMULATIONS,
} from "@/mocks/performance";
import type {
  AccuracyPoint,
  AgentPerformance,
  CalibrationBucket,
  FalsePositiveCause,
  HypothesisPoint,
  PerformanceSummary,
  SimulationRun,
} from "@/types";

export interface PerformanceBundle {
  summary: PerformanceSummary;
  accuracy: AccuracyPoint[];
  agents: AgentPerformance[];
  calibration: CalibrationBucket[];
  hypotheses: HypothesisPoint[];
  falsePositives: FalsePositiveCause[];
  simulations: SimulationRun[];
}

export const performanceService = {
  getBundle: () =>
    request<PerformanceBundle>("/performance", () => ({
      summary: MOCK_PERFORMANCE_SUMMARY,
      accuracy: MOCK_ACCURACY,
      agents: MOCK_AGENT_PERFORMANCE,
      calibration: MOCK_CALIBRATION,
      hypotheses: MOCK_HYPOTHESES,
      falsePositives: MOCK_FALSE_POSITIVE_CAUSES,
      simulations: MOCK_SIMULATIONS,
    })),
};
