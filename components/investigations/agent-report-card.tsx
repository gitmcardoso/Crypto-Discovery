"use client";

import { useState } from "react";
import { ChevronDown, Lock } from "lucide-react";
import { AgentIcon } from "@/components/agents/agent-icon";
import { ConfidenceMeter } from "@/components/investigations/confidence-meter";
import { AGENT_NAMES } from "@/lib/labels";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AgentReport } from "@/types";

export function AgentReportCard({ report, defaultOpen = false }: { report: AgentReport; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `report-${report.agentId}`;

  return (
    <article className="rounded-xl border border-border bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center gap-3 px-4 py-3 text-left md:px-5"
      >
        <AgentIcon id={report.agentId} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-sm font-semibold">{AGENT_NAMES[report.agentId]}</h3>
          <time dateTime={report.analyzedAt} className="text-xs text-muted-foreground">
            Analyzed {formatDateTime(report.analyzedAt)}
          </time>
        </div>
        <ConfidenceMeter value={report.confidence} compact />
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {!open && <p className="line-clamp-2 px-4 pb-4 text-sm leading-relaxed text-muted-foreground md:px-5">{report.conclusion}</p>}

      {open && (
        <div id={id} className="flex flex-col gap-5 border-t border-border px-4 py-4 md:px-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Section title="Key observations" items={report.observations} />
            <Section title="Evidence found" items={report.evidence} marker="violet" />
          </div>
          <Section title="Limitations" items={report.limitations} marker="warning" />
          <div className="flex flex-col gap-1.5 rounded-lg bg-muted/40 p-3">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Conclusion</span>
            <p className="text-sm leading-relaxed">{report.conclusion}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ConfidenceMeter value={report.confidence} />
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground" title="Reports are immutable once submitted">
              <Lock className="size-3" aria-hidden /> sha {report.reportHash}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}

function Section({ title, items, marker = "muted" }: { title: string; items: string[]; marker?: "muted" | "violet" | "warning" }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</h4>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">None reported.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {items.map((item) => (
            <li key={item} className="flex gap-2 text-sm leading-relaxed">
              <span
                className={cn(
                  "mt-2 size-1 shrink-0 rounded-full",
                  marker === "violet" && "bg-violet",
                  marker === "warning" && "bg-warning",
                  marker === "muted" && "bg-muted-foreground",
                )}
                aria-hidden
              />
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
