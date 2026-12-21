"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, PageIntro } from "@/components/shared/panel";
import { AgentStatusBadge, DemoBadge } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { AgentFlow } from "@/components/agents/agent-flow";
import { AgentDetail } from "@/components/agents/agent-detail";
import { useAgents } from "@/hooks/use-data";
import { formatDuration, formatRelative } from "@/lib/format";
import type { AgentId } from "@/types";

export function AgentCenter() {
  const { data, error, isLoading, mutate } = useAgents();
  const router = useRouter();
  const params = useSearchParams();
  const selectedId = params.get("agent") as AgentId | null;
  const selected = data?.find((a) => a.id === selectedId) ?? null;

  const select = (id: AgentId | null) => router.replace(id ? `/agents?agent=${id}` : "/agents", { scroll: false });

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="Agent Center"
        description="Seven agents, each with a narrow responsibility. Disagreement between them is surfaced, never averaged away."
        actions={<DemoBadge />}
      />

      {error ? (
        <ErrorState onRetry={() => mutate()} />
      ) : isLoading || !data ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <AgentFlow agents={data} onSelect={select} />
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.map((agent) => (
              <li key={agent.id}>
                <button
                  type="button"
                  onClick={() => select(agent.id)}
                  className="flex h-full w-full flex-col gap-4 rounded-xl border border-border bg-card p-5 text-left transition-colors hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <AgentIcon id={agent.id} size="lg" />
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold">{agent.name}</span>
                        <span className="text-xs text-muted-foreground">{agent.shortRole}</span>
                      </div>
                    </div>
                    <AgentStatusBadge status={agent.status} />
                  </div>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{agent.description}</p>
                  <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-border pt-4 text-xs">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground">Last run</dt>
                      <dd className="font-medium">{formatRelative(agent.lastRun)}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground">Avg. time</dt>
                      <dd className="font-medium tabular">{formatDuration(agent.avgProcessingMs)}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-muted-foreground">Done 24h</dt>
                      <dd className="font-medium tabular">{agent.tasksCompleted24h}</dd>
                    </div>
                  </dl>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <AgentDetail agent={selected} onOpenChange={(open) => !open && select(null)} />
    </div>
  );
}
