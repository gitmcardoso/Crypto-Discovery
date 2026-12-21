import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { StatusDot, type Tone } from "@/components/shared/status-dot";
import { AGENT_STATUS_LABELS, LIQUIDITY_LABELS, STATUS_DESCRIPTIONS, STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { AgentStatus, DiscoveryStatus, LiquidityStatus } from "@/types";

const TONE_PILL: Record<Tone, string> = {
  positive: "bg-positive/10 text-positive ring-positive/25",
  negative: "bg-negative/10 text-negative ring-negative/25",
  warning: "bg-warning/10 text-warning ring-warning/25",
  violet: "bg-primary/12 text-violet ring-primary/30",
  muted: "bg-muted text-muted-foreground ring-border",
};

export function Pill({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[11px] font-medium ring-1 ring-inset",
        TONE_PILL[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const STATUS_TONE: Record<DiscoveryStatus, Tone> = {
  new: "violet",
  investigating: "violet",
  evidence_pending: "warning",
  conflicting: "warning",
  high_risk: "negative",
  archived: "muted",
};

export function DiscoveryStatusBadge({ status }: { status: DiscoveryStatus }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="inline-flex" />}>
        <Pill tone={STATUS_TONE[status]}>
          <StatusDot tone={STATUS_TONE[status]} pulse={status === "new" || status === "investigating"} />
          {STATUS_LABELS[status]}
        </Pill>
      </TooltipTrigger>
      <TooltipContent>{STATUS_DESCRIPTIONS[status]}</TooltipContent>
    </Tooltip>
  );
}

const LIQ_TONE: Record<LiquidityStatus, Tone> = { deep: "positive", moderate: "violet", thin: "warning", unknown: "muted" };

export function LiquidityBadge({ liquidity }: { liquidity: LiquidityStatus }) {
  return <Pill tone={LIQ_TONE[liquidity]}>{LIQUIDITY_LABELS[liquidity]}</Pill>;
}

export const AGENT_TONE: Record<AgentStatus, Tone> = {
  running: "positive",
  idle: "muted",
  processing: "violet",
  warning: "warning",
  error: "negative",
};

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return (
    <Pill tone={AGENT_TONE[status]}>
      <StatusDot tone={AGENT_TONE[status]} pulse={status === "running" || status === "processing"} />
      {AGENT_STATUS_LABELS[status]}
    </Pill>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span className={cn("inline-flex", className)} />}>
        <span className="rounded border border-dashed border-border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          Demo data
        </span>
      </TooltipTrigger>
      <TooltipContent>Fictional, deterministic demonstration data. Not real exchange data.</TooltipContent>
    </Tooltip>
  );
}
