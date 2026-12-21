import type {
  AgentId,
  AgentStatus,
  DiscoveryStatus,
  HistoryRecordType,
  LiquidityStatus,
  OrchestratorVerdict,
} from "@/types";

export const STATUS_LABELS: Record<DiscoveryStatus, string> = {
  new: "New Discovery",
  investigating: "Under Investigation",
  evidence_pending: "Evidence Pending",
  conflicting: "Conflicting Evidence",
  high_risk: "High Risk",
  archived: "Archived",
};

export const STATUS_DESCRIPTIONS: Record<DiscoveryStatus, string> = {
  new: "Flagged by the Discovery Scanner; agents have not finished analysis.",
  investigating: "Specialist agents are actively producing reports.",
  evidence_pending: "Waiting for additional data or a confirming source.",
  conflicting: "Agent reports disagree materially.",
  high_risk: "Liquidity, spread or data-quality risks dominate the findings.",
  archived: "Investigation closed. Reports are frozen.",
};

export const LIQUIDITY_LABELS: Record<LiquidityStatus, string> = {
  deep: "Deep",
  moderate: "Moderate",
  thin: "Thin",
  unknown: "Unknown",
};

export const AGENT_STATUS_LABELS: Record<AgentStatus, string> = {
  running: "Running",
  idle: "Idle",
  processing: "Processing",
  warning: "Warning",
  error: "Error",
};

export const AGENT_NAMES: Record<AgentId, string> = {
  "data-collector": "Data Collector",
  "discovery-scanner": "Discovery Scanner",
  "technical-analyst": "Technical Analyst",
  "market-researcher": "Market Researcher",
  "risk-analyst": "Risk Analyst",
  skeptic: "Skeptic Agent",
  orchestrator: "Orchestrator",
};

export const VERDICT_LABELS: Record<OrchestratorVerdict, string> = {
  activity_supported: "Activity supported by context",
  activity_unexplained: "Activity unexplained",
  conflicting_evidence: "Conflicting evidence",
  risk_dominant: "Risk dominant",
  insufficient_data: "Insufficient data",
};

export const HISTORY_TYPE_LABELS: Record<HistoryRecordType, string> = {
  discovery: "Discovery",
  investigation_completed: "Investigation completed",
  investigation_discarded: "Investigation discarded",
  orchestrator_decision: "Orchestrator decision",
  agent_report: "Agent report",
  system_event: "System event",
};
