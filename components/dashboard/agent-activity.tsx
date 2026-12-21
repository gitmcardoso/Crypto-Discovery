"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Panel, ErrorState, LoadingRows } from "@/components/shared/panel";
import { AgentStatusBadge } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAgents } from "@/hooks/use-data";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AgentActivity() {
  const { data, error, isLoading, mutate } = useAgents();

  return (
    <Panel
      title="Agent activity"
      description="The seven components of the multi-agent pipeline."
      actions={
        <Link href="/agents" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Agent Center <ArrowUpRight className="size-3.5" />
        </Link>
      }
      bodyClassName="p-0 md:p-0"
    >
      {error ? (
        <ErrorState onRetry={() => mutate()} />
      ) : isLoading || !data ? (
        <div className="p-4">
          <LoadingRows rows={7} />
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {data.map((agent) => (
            <li key={agent.id}>
              <Link
                href={`/agents?agent=${agent.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 md:px-5"
              >
                <AgentIcon id={agent.id} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium">{agent.name}</span>
                  <span className="truncate text-xs text-muted-foreground">Last activity {formatRelative(agent.lastActivity)}</span>
                </div>
                <div className="hidden flex-col items-end text-xs sm:flex">
                  <span className="font-medium tabular">{agent.tasksQueued}</span>
                  <span className="text-muted-foreground">queued</span>
                </div>
                <Health uptime={agent.uptimePct} />
                <AgentStatusBadge status={agent.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Health({ uptime }: { uptime: number }) {
  const bars = 5;
  const filled = uptime >= 99.9 ? 5 : uptime >= 99.5 ? 4 : uptime >= 98 ? 3 : uptime >= 95 ? 2 : 1;
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="hidden items-end gap-0.5 md:flex" aria-label={`Uptime ${uptime}%`} />}>
        {Array.from({ length: bars }).map((_, i) => (
          <span
            key={i}
            className={cn("w-1 rounded-sm", i < filled ? (filled <= 2 ? "bg-negative" : filled === 3 ? "bg-warning" : "bg-positive") : "bg-muted")}
            style={{ height: 6 + i * 2 }}
          />
        ))}
      </TooltipTrigger>
      <TooltipContent>Uptime (24h): {uptime}%</TooltipContent>
    </Tooltip>
  );
}
