export type DiscoveryStatus =
  | "new"
  | "investigating"
  | "evidence_pending"
  | "conflicting"
  | "high_risk"
  | "archived";

export type LiquidityStatus = "deep" | "moderate" | "thin" | "unknown";

export type ObservationWindow = "1h" | "4h" | "24h" | "7d";

export type QuotePair = "USDT" | "USDC" | "BTC" | "ETH";

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  pair: QuotePair;
  price: number;
  /** null when no reliable circulating supply data exists */
  marketCap: number | null;
  circulatingSupply: number | null;
  change24h: number;
  volume24h: number;
  /** Current volume divided by the 30d average for the same window */
  relativeVolume: number;
  /** Annualized realized volatility, in percent */
  volatility: number;
  liquidity: LiquidityStatus;
  /** Bid/ask spread in basis points; null when order book data is missing */
  spreadBps: number | null;
  status: DiscoveryStatus;
  discoveredAt: string;
  observationWindow: ObservationWindow;
}

export type AgentId =
  | "data-collector"
  | "discovery-scanner"
  | "technical-analyst"
  | "market-researcher"
  | "risk-analyst"
  | "skeptic"
  | "orchestrator";

export type AgentStatus = "running" | "idle" | "processing" | "warning" | "error";

export interface AgentLogEntry {
  time: string;
  message: string;
  assetId?: string;
}

export interface Agent {
  id: AgentId;
  name: string;
  shortRole: string;
  description: string;
  status: AgentStatus;
  lastActivity: string;
  lastRun: string;
  tasksQueued: number;
  tasksCompleted24h: number;
  avgProcessingMs: number;
  uptimePct: number;
  reportsProduced: number;
  investigationsHandled: number;
  activity: AgentLogEntry[];
  errors: AgentLogEntry[];
  inputs: AgentId[];
}

export type Confidence = "low" | "medium" | "high";

export interface AgentReport {
  agentId: AgentId;
  analyzedAt: string;
  observations: string[];
  evidence: string[];
  limitations: string[];
  confidence: number;
  conclusion: string;
  reportHash: string;
}

export type EvidenceKind = "market" | "technical" | "context" | "risk" | "counter" | "decision";

export interface EvidenceEvent {
  time: string;
  kind: EvidenceKind;
  agentId: AgentId;
  title: string;
  detail: string;
}

export type OrchestratorVerdict =
  | "activity_supported"
  | "activity_unexplained"
  | "conflicting_evidence"
  | "risk_dominant"
  | "insufficient_data";

export interface Investigation {
  assetId: string;
  openedAt: string;
  updatedAt: string;
  status: DiscoveryStatus;
  reports: AgentReport[];
  timeline: EvidenceEvent[];
  summary: {
    verdict: OrchestratorVerdict;
    headline: string;
    rationale: string[];
    divergences: string[];
    openQuestions: string[];
    consolidatedConfidence: number;
  };
}

export type SystemEventType =
  | "asset_identified"
  | "technical_started"
  | "research_completed"
  | "risk_flagged"
  | "investigation_closed"
  | "report_submitted"
  | "investigation_discarded"
  | "source_sync";

export interface SystemEvent {
  id: string;
  time: string;
  type: SystemEventType;
  agentId: AgentId;
  assetId?: string;
  message: string;
}

export type ChartRange = "1h" | "24h" | "7d" | "30d";
export type PriceRange = "1h" | "4h" | "1d" | "7d" | "30d";

export interface AnomalyPoint {
  label: string;
  unusual: number;
  flagged: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OverviewStats {
  monitored: number;
  underInvestigation: number;
  completed: number;
  agentsOperational: number;
  agentsTotal: number;
  recentAlerts: number;
}

export interface Notification {
  id: string;
  time: string;
  title: string;
  description: string;
  severity: "info" | "warning" | "critical";
  href?: string;
}

export type HistoryRecordType =
  | "discovery"
  | "investigation_completed"
  | "investigation_discarded"
  | "orchestrator_decision"
  | "agent_report"
  | "system_event";

export interface HistoryRecord {
  id: string;
  time: string;
  type: HistoryRecordType;
  assetId?: string;
  agentId: AgentId;
  status?: DiscoveryStatus;
  title: string;
  summary: string;
  details: { label: string; value: string }[];
  reportHash?: string;
}

export interface PerformanceSummary {
  totalDiscoveries: number;
  confirmed: number;
  falsePositives: number;
  inconclusive: number;
  avgLeadTimeHours: number;
  calibrationError: number;
}

export interface AccuracyPoint {
  month: string;
  precision: number;
  recall: number;
}

export interface AgentPerformance {
  agentId: AgentId;
  precision: number;
  calibration: number;
  reports: number;
}

export interface CalibrationBucket {
  bucket: string;
  predicted: number;
  observed: number;
  count: number;
}

export interface HypothesisPoint {
  month: string;
  confirmed: number;
  falsePositive: number;
  inconclusive: number;
}

export interface FalsePositiveCause {
  cause: string;
  count: number;
}

export interface SimulationRun {
  id: string;
  name: string;
  period: string;
  hypotheses: number;
  confirmed: number;
  hitRate: number;
  medianLeadHours: number;
}

export interface MarketPoint {
  label: string;
  volume: number;
  volatility: number;
  advancers: number;
  decliners: number;
}
