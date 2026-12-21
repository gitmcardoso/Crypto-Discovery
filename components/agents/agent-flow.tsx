"use client";

import { ChevronRight, ChevronDown } from "lucide-react";
import { Panel } from "@/components/shared/panel";
import { StatusDot } from "@/components/shared/status-dot";
import { AGENT_TONE } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { cn } from "@/lib/utils";
import type { Agent, AgentId } from "@/types";

const STAGES: { label: string; agents: AgentId[] }[] = [
  { label: "Ingest", agents: ["data-collector"] },
  { label: "Detect", agents: ["discovery-scanner"] },
  { label: "Analyze in parallel", agents: ["technical-analyst", "market-researcher", "risk-analyst"] },
  { label: "Challenge", agents: ["skeptic"] },
  { label: "Consolidate", agents: ["orchestrator"] },
];

export function AgentFlow({ agents, onSelect }: { agents: Agent[]; onSelect: (id: AgentId) => void }) {
  const byId = Object.fromEntries(agents.map((a) => [a.id, a])) as Record<AgentId, Agent>;

  return (
    <Panel
      title="Communication flow"
      description="Reports move left to right. Specialists never see each other's conclusions before submitting — the Skeptic and Orchestrator receive all of them."
    >
      <ol className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
        {STAGES.map((stage, si) => (
          <li key={stage.label} className="flex flex-col items-center gap-2 lg:flex-1 lg:flex-row">
            <div className="flex w-full flex-col gap-2">
              <span className="text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {stage.label}
              </span>
              <div className="flex flex-col gap-2">
                {stage.agents.map((id) => {
                  const agent = byId[id];
                  if (!agent) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelect(id)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border border-border bg-background/60 px-3 py-2.5 text-left transition-colors hover:border-primary/50 hover:bg-primary/5",
                        id === "orchestrator" && "border-primary/40 bg-primary/10",
                      )}
                    >
                      <AgentIcon id={id} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-xs font-medium">{agent.name}</span>
                      <StatusDot tone={AGENT_TONE[agent.status]} pulse={agent.status === "processing" || agent.status === "running"} />
                    </button>
                  );
                })}
              </div>
            </div>
            {si < STAGES.length - 1 && (
              <span className="flex shrink-0 items-center text-muted-foreground/60" aria-hidden>
                <ChevronDown className="size-4 lg:hidden" />
                <ChevronRight className="hidden size-4 lg:block" />
              </span>
            )}
          </li>
        ))}
      </ol>
    </Panel>
  );
}
