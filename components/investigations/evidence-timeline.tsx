import { Panel } from "@/components/shared/panel";
import { Pill } from "@/components/shared/badges";
import type { Tone } from "@/components/shared/status-dot";
import { AGENT_NAMES } from "@/lib/labels";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EvidenceEvent, EvidenceKind } from "@/types";

const KIND: Record<EvidenceKind, { label: string; tone: Tone; dot: string }> = {
  market: { label: "Market", tone: "violet", dot: "bg-primary" },
  technical: { label: "Technical", tone: "muted", dot: "bg-muted-foreground" },
  context: { label: "Context", tone: "positive", dot: "bg-positive" },
  risk: { label: "Risk", tone: "negative", dot: "bg-negative" },
  counter: { label: "Counter-evidence", tone: "warning", dot: "bg-warning" },
  decision: { label: "Decision", tone: "violet", dot: "bg-violet" },
};

export function EvidenceTimeline({ events }: { events: EvidenceEvent[] }) {
  const sorted = [...events].sort((a, b) => a.time.localeCompare(b.time));
  return (
    <Panel title="Evidence timeline" description="Every event and piece of evidence, in chronological order.">
      <ol className="flex flex-col">
        {sorted.map((ev, i) => (
          <li key={`${ev.time}-${i}`} className="relative flex gap-4 pb-5 last:pb-0">
            {i < sorted.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-border" aria-hidden />}
            <span className={cn("mt-1.5 size-[11px] shrink-0 rounded-full ring-4 ring-card", KIND[ev.kind].dot)} aria-hidden />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{ev.title}</span>
                <Pill tone={KIND[ev.kind].tone}>{KIND[ev.kind].label}</Pill>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{ev.detail}</p>
              <span className="text-xs text-muted-foreground">
                <time dateTime={ev.time}>{formatDateTime(ev.time)}</time> · {AGENT_NAMES[ev.agentId]}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
