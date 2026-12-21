import { minutesAgo, hoursAgo } from "@/lib/demo-clock";
import type { Notification, SystemEvent } from "@/types";

export const MOCK_EVENTS: SystemEvent[] = [
  { id: "ev-01", time: minutesAgo(1), type: "source_sync", agentId: "data-collector", message: "Market snapshot synchronized (412 symbols)" },
  { id: "ev-02", time: minutesAgo(3), type: "technical_started", agentId: "technical-analyst", assetId: "demo-mrl", message: "Technical analysis started for MRL" },
  { id: "ev-03", time: minutesAgo(4), type: "asset_identified", agentId: "discovery-scanner", assetId: "demo-mrl", message: "New asset identified: MRL — relative volume 7.7×" },
  { id: "ev-04", time: minutesAgo(9), type: "asset_identified", agentId: "discovery-scanner", assetId: "demo-fer", message: "New asset identified: FER — range expansion" },
  { id: "ev-05", time: minutesAgo(12), type: "investigation_closed", agentId: "orchestrator", assetId: "demo-arcw", message: "Investigation finalized: ARCW archived" },
  { id: "ev-06", time: minutesAgo(17), type: "report_submitted", agentId: "technical-analyst", assetId: "demo-hlx", message: "Technical report sent to Orchestrator: HLX" },
  { id: "ev-07", time: minutesAgo(19), type: "risk_flagged", agentId: "risk-analyst", assetId: "demo-nmb", message: "Elevated risk identified: NMB thin liquidity" },
  { id: "ev-08", time: minutesAgo(26), type: "research_completed", agentId: "market-researcher", assetId: "demo-hlx", message: "Context research completed: HLX" },
  { id: "ev-09", time: minutesAgo(44), type: "risk_flagged", agentId: "risk-analyst", assetId: "demo-kro", message: "Elevated risk identified: KRO order book depth" },
  { id: "ev-10", time: minutesAgo(48), type: "report_submitted", agentId: "skeptic", assetId: "demo-qmsh", message: "Counter-evidence report sent to Orchestrator: QMSH" },
  { id: "ev-11", time: minutesAgo(58), type: "research_completed", agentId: "market-researcher", assetId: "demo-qmsh", message: "Context research completed: QMSH — no catalyst" },
  { id: "ev-12", time: hoursAgo(2), type: "investigation_discarded", agentId: "orchestrator", assetId: "demo-cbr", message: "Investigation discarded: CBR — market-wide move" },
  { id: "ev-13", time: hoursAgo(3), type: "asset_identified", agentId: "discovery-scanner", assetId: "demo-stid", message: "New asset identified: STID" },
  { id: "ev-14", time: hoursAgo(4), type: "technical_started", agentId: "technical-analyst", assetId: "demo-vnt", message: "Technical analysis started for VNT" },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n-1", time: minutesAgo(4), title: "New discovery: MRL", description: "Relative volume 7.7× in the 1h window.", severity: "info", href: "/investigations/demo-mrl" },
  { id: "n-2", time: minutesAgo(7), title: "Risk Analyst latency", description: "Queue above threshold; processing 2.3× slower.", severity: "warning", href: "/agents?agent=risk-analyst" },
  { id: "n-3", time: minutesAgo(19), title: "High risk: NMB", description: "Spread 61 bps and supply data unavailable.", severity: "critical", href: "/investigations/demo-nmb" },
  { id: "n-4", time: minutesAgo(48), title: "Conflicting evidence: QMSH", description: "Skeptic found single-venue volume concentration.", severity: "warning", href: "/investigations/demo-qmsh" },
];
