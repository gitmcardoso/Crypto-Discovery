import { MOCK_ASSETS } from "@/mocks/assets";
import { MOCK_EVENTS } from "@/mocks/events";
import { buildInvestigation } from "@/mocks/investigations";
import { AGENT_NAMES, STATUS_LABELS, VERDICT_LABELS } from "@/lib/labels";
import { formatDateTime } from "@/lib/format";
import type { HistoryRecord } from "@/types";

function build(): HistoryRecord[] {
  const records: HistoryRecord[] = [];

  for (const asset of MOCK_ASSETS) {
    const inv = buildInvestigation(asset);
    records.push({
      id: `disc-${asset.id}`,
      time: asset.discoveredAt,
      type: "discovery",
      assetId: asset.id,
      agentId: "discovery-scanner",
      status: asset.status,
      title: `Discovery: ${asset.symbol}`,
      summary: `Relative volume ${asset.relativeVolume.toFixed(1)}× over ${asset.observationWindow}.`,
      details: [
        { label: "Asset", value: `${asset.name} (${asset.symbol}/${asset.pair})` },
        { label: "Observation window", value: asset.observationWindow },
        { label: "Discovered at", value: formatDateTime(asset.discoveredAt) },
        { label: "Status", value: STATUS_LABELS[asset.status] },
      ],
      reportHash: inv.reports[0].reportHash,
    });

    for (const report of inv.reports.slice(1)) {
      records.push({
        id: `rep-${asset.id}-${report.agentId}`,
        time: report.analyzedAt,
        type: "agent_report",
        assetId: asset.id,
        agentId: report.agentId,
        title: `${AGENT_NAMES[report.agentId]} report: ${asset.symbol}`,
        summary: report.conclusion,
        details: [
          { label: "Confidence", value: `${Math.round(report.confidence * 100)}%` },
          { label: "Observations", value: report.observations.join(" ") },
          { label: "Evidence", value: report.evidence.join(" ") },
          { label: "Limitations", value: report.limitations.join(" ") },
          { label: "Analyzed at", value: formatDateTime(report.analyzedAt) },
        ],
        reportHash: report.reportHash,
      });
    }

    records.push({
      id: `dec-${asset.id}`,
      time: inv.updatedAt,
      type:
        asset.status === "archived"
          ? asset.id === "demo-cbr"
            ? "investigation_discarded"
            : "investigation_completed"
          : "orchestrator_decision",
      assetId: asset.id,
      agentId: "orchestrator",
      status: asset.status,
      title: `${VERDICT_LABELS[inv.summary.verdict]}: ${asset.symbol}`,
      summary: inv.summary.headline,
      details: [
        { label: "Verdict", value: VERDICT_LABELS[inv.summary.verdict] },
        { label: "Consolidated confidence", value: `${Math.round(inv.summary.consolidatedConfidence * 100)}%` },
        { label: "Divergences", value: inv.summary.divergences.join(" ") },
        { label: "Decided at", value: formatDateTime(inv.updatedAt) },
      ],
      reportHash: inv.reports[4].reportHash,
    });
  }

  for (const ev of MOCK_EVENTS.filter((e) => e.type === "source_sync" || e.type === "risk_flagged")) {
    records.push({
      id: `sys-${ev.id}`,
      time: ev.time,
      type: "system_event",
      assetId: ev.assetId,
      agentId: ev.agentId,
      title: ev.message,
      summary: `Emitted by ${AGENT_NAMES[ev.agentId]}.`,
      details: [
        { label: "Event type", value: ev.type },
        { label: "Emitted at", value: formatDateTime(ev.time) },
      ],
    });
  }

  return records.sort((a, b) => b.time.localeCompare(a.time));
}

export const MOCK_HISTORY: HistoryRecord[] = build();
