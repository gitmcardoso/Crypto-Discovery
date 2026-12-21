import { MINUTE } from "@/lib/demo-clock";
import { formatCompact, formatMultiplier, formatPercent } from "@/lib/format";
import { shortHash } from "@/lib/seeded";
import type {
  AgentId,
  AgentReport,
  Asset,
  EvidenceEvent,
  Investigation,
  OrchestratorVerdict,
} from "@/types";

const CONTEXT_FINDINGS: Record<string, { found: boolean; note: string; ageDays?: number }> = {
  "demo-hlx": { found: true, note: "Official blog announced mainnet upgrade v2.1 with fee changes", ageDays: 6 },
  "demo-orb": { found: true, note: "Governance vote passed to expand staking rewards", ageDays: 1 },
  "demo-vnt": { found: true, note: "Partnership announcement on the project's verified account", ageDays: 0 },
  "demo-zph": { found: true, note: "Quarterly development report published on GitHub", ageDays: 2 },
  "demo-lmd": { found: true, note: "Treasury proposal LIP-42 entered voting", ageDays: 0 },
  "demo-arcw": { found: true, note: "Token unlock schedule completed as documented", ageDays: 1 },
  "demo-stid": { found: false, note: "Unverified social posts reference an integration; no primary source" },
};

function at(base: string, offsetMinutes: number) {
  return new Date(new Date(base).getTime() + offsetMinutes * MINUTE).toISOString();
}

function hashFor(asset: Asset, agent: AgentId) {
  return shortHash(`${asset.id}:${agent}:${asset.discoveredAt}`);
}

export function buildInvestigation(asset: Asset): Investigation {
  const opened = asset.discoveredAt;
  const context = CONTEXT_FINDINGS[asset.id] ?? { found: false, note: "No primary-source announcement located in the observation window" };
  const thin = asset.liquidity === "thin" || asset.liquidity === "unknown";
  const supplyMissing = asset.marketCap === null;
  const singleVenue = asset.id === "demo-qmsh" || asset.id === "demo-kro" || asset.id === "demo-spn";
  const extremeVol = asset.volatility > 150;
  const up = asset.change24h >= 0;

  const rsiApprox = Math.min(92, Math.max(18, 50 + asset.change24h * 1.1));

  const reports: AgentReport[] = [
    {
      agentId: "discovery-scanner",
      analyzedAt: opened,
      observations: [
        `Relative volume reached ${formatMultiplier(asset.relativeVolume)} the 30-day baseline over the ${asset.observationWindow} window.`,
        `24h price change of ${formatPercent(asset.change24h)} with annualized realized volatility at ${asset.volatility}%.`,
      ],
      evidence: [
        `24h volume ${formatCompact(asset.volume24h)} vs. expected ${formatCompact(asset.volume24h / asset.relativeVolume)}.`,
        "Threshold crossed on two consecutive scans (not a single-tick artifact).",
      ],
      limitations: [
        "Detection is statistical; it does not imply a cause or a direction.",
        "Baseline excludes the most recent 24h to avoid look-ahead contamination.",
      ],
      confidence: Math.min(0.95, 0.55 + asset.relativeVolume / 30),
      conclusion: "Activity is statistically unusual and warrants investigation.",
      reportHash: hashFor(asset, "discovery-scanner"),
    },
    {
      agentId: "technical-analyst",
      analyzedAt: at(opened, 6),
      observations: [
        `RSI(14) near ${rsiApprox.toFixed(0)} — ${rsiApprox > 70 ? "overbought territory" : rsiApprox < 30 ? "oversold territory" : "neutral range"}.`,
        up ? "Price closed above the 20 and 50-period moving averages." : "Price closed below the 20-period moving average.",
        `MACD histogram ${up ? "expanding positively" : "turning negative"} during the surge window.`,
      ],
      evidence: [
        `Volume expansion coincides with the price move (${formatMultiplier(asset.relativeVolume)}).`,
        extremeVol ? "Historical volatility in the top decile of the monitored universe." : "Historical volatility within the normal range for this asset.",
      ],
      limitations: [
        "Indicators describe past behavior and have no standalone predictive validity.",
        thin ? "Thin order books make indicator readings sensitive to small trades." : "Readings computed on aggregated candles only.",
      ],
      confidence: thin ? 0.48 : 0.66,
      conclusion: up
        ? "Price structure reflects a momentum expansion accompanied by volume."
        : "Price structure reflects active selling accompanied by elevated volume.",
      reportHash: hashFor(asset, "technical-analyst"),
    },
    {
      agentId: "market-researcher",
      analyzedAt: at(opened, 14),
      observations: [context.note + "."],
      evidence: context.found
        ? [
            "Primary source verified (official domain / verified account).",
            context.ageDays === 0 ? "Publication timestamp falls inside the observation window." : `Publication is ${context.ageDays} day(s) older than the activity spike.`,
          ]
        : ["No official announcement, repository release or governance event identified."],
      limitations: [
        "Off-chain and private channels are not monitored.",
        "Sentiment from social media is reported but not weighted as evidence.",
      ],
      confidence: context.found ? 0.72 : 0.35,
      conclusion: context.found
        ? "A plausible, verifiable catalyst exists."
        : "No verifiable catalyst; activity remains unexplained by public information.",
      reportHash: hashFor(asset, "market-researcher"),
    },
    {
      agentId: "risk-analyst",
      analyzedAt: at(opened, 19),
      observations: [
        `Liquidity classified as ${asset.liquidity}${asset.spreadBps !== null ? ` with a ${asset.spreadBps} bps spread` : ""}.`,
        supplyMissing ? "Circulating supply and market capitalization: Dados indisponíveis." : `Market cap ${formatCompact(asset.marketCap)} based on reported circulating supply.`,
      ],
      evidence: [
        thin ? "Top-of-book depth insufficient to absorb moderate orders without slippage." : "Order book depth consistent with reported volume.",
        extremeVol ? "Realized volatility above 150% — extreme regime." : "Volatility regime elevated but not extreme.",
      ],
      limitations: [
        asset.spreadBps === null ? "Order book snapshot unavailable — spread could not be measured." : "Spread measured on a single snapshot.",
        "Holder concentration data is not part of the current data source.",
      ],
      confidence: 0.7,
      conclusion: thin || extremeVol || supplyMissing ? "Risk profile is elevated; data quality limits conclusions." : "Risk profile is within acceptable bounds for further observation.",
      reportHash: hashFor(asset, "risk-analyst"),
    },
    {
      agentId: "skeptic",
      analyzedAt: at(opened, 26),
      observations: [
        singleVenue ? "Majority of volume concentrated on a single venue." : "Volume distributed across multiple venues.",
        context.found && (context.ageDays ?? 0) > 3 ? "The cited catalyst predates the move by several days, weakening the causal link." : "No obvious timing contradiction with the catalyst.",
      ],
      evidence: [
        singleVenue ? "Trade-size distribution shows repeated identical lot sizes (possible wash trading)." : "Trade-size distribution appears organic.",
        "Move compared against the market-wide index: correlation below 0.3 (asset-specific).",
      ],
      limitations: ["Counter-evidence is probabilistic; absence of red flags is not confirmation."],
      confidence: singleVenue ? 0.68 : 0.52,
      conclusion: singleVenue
        ? "Material counter-evidence found; activity may be artificial."
        : "No decisive counter-evidence; hypothesis not refuted.",
      reportHash: hashFor(asset, "skeptic"),
    },
  ];

  let verdict: OrchestratorVerdict;
  if (supplyMissing && asset.spreadBps === null) verdict = "insufficient_data";
  else if (singleVenue && context.found === false) verdict = "conflicting_evidence";
  else if (singleVenue) verdict = "conflicting_evidence";
  else if (thin && extremeVol) verdict = "risk_dominant";
  else if (context.found) verdict = "activity_supported";
  else verdict = "activity_unexplained";

  const HEADLINES: Record<OrchestratorVerdict, string> = {
    activity_supported: "Unusual activity is consistent with a verifiable public catalyst.",
    activity_unexplained: "Unusual activity confirmed, but no verifiable cause was found.",
    conflicting_evidence: "Agents disagree: activity may be partially artificial.",
    risk_dominant: "Risk factors dominate; findings are not reliable at current liquidity.",
    insufficient_data: "Insufficient data to reach a consolidated conclusion.",
  };

  const divergences: string[] = [];
  if (singleVenue) divergences.push("Technical Analyst reads organic momentum; Skeptic Agent flags venue concentration.");
  if (context.found && (context.ageDays ?? 0) > 3) divergences.push("Market Researcher cites a catalyst the Skeptic Agent considers stale.");
  if (thin) divergences.push("Technical readings are discounted by the Risk Analyst due to thin liquidity.");
  if (divergences.length === 0) divergences.push("No material divergence between agents.");

  const timeline: EvidenceEvent[] = [
    { time: opened, kind: "market", agentId: "discovery-scanner", title: "Unusual activity detected", detail: `Relative volume ${formatMultiplier(asset.relativeVolume)} over ${asset.observationWindow}.` },
    { time: at(opened, 6), kind: "technical", agentId: "technical-analyst", title: "Technical structure assessed", detail: reports[1].conclusion },
    { time: at(opened, 14), kind: "context", agentId: "market-researcher", title: context.found ? "Catalyst located" : "No catalyst located", detail: context.note },
    { time: at(opened, 19), kind: "risk", agentId: "risk-analyst", title: "Risk profile reviewed", detail: reports[3].conclusion },
    { time: at(opened, 26), kind: "counter", agentId: "skeptic", title: "Counter-evidence review", detail: reports[4].conclusion },
    { time: at(opened, 31), kind: "decision", agentId: "orchestrator", title: "Summary consolidated", detail: HEADLINES[verdict] },
  ];

  const consolidated = reports.reduce((sum, r) => sum + r.confidence, 0) / reports.length;

  return {
    assetId: asset.id,
    openedAt: opened,
    updatedAt: at(opened, 31),
    status: asset.status,
    reports,
    timeline,
    summary: {
      verdict,
      headline: HEADLINES[verdict],
      rationale: [
        `Activity: ${formatMultiplier(asset.relativeVolume)} relative volume, ${formatPercent(asset.change24h)} price change.`,
        `Context: ${context.found ? "verifiable catalyst present" : "no verifiable catalyst"}.`,
        `Liquidity: ${asset.liquidity}${supplyMissing ? "; supply data unavailable" : ""}.`,
      ],
      divergences,
      openQuestions: [
        "Does relative volume persist through the next observation window?",
        context.found ? "Is the catalyst's timing causally linked to the move?" : "Will a primary-source explanation emerge?",
      ],
      consolidatedConfidence: Number((consolidated * (verdict === "conflicting_evidence" ? 0.8 : 1)).toFixed(2)),
    },
  };
}
