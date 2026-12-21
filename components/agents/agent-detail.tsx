"use client";

import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgentStatusBadge } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { AGENT_NAMES } from "@/lib/labels";
import { formatDateTime, formatDuration, formatRelative } from "@/lib/format";
import type { Agent, AgentLogEntry } from "@/types";

export function AgentDetail({ agent, onOpenChange }: { agent: Agent | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={!!agent} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        {agent && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <AgentIcon id={agent.id} size="lg" />
                <div className="flex flex-col gap-1">
                  <DialogTitle className="flex items-center gap-2">
                    {agent.name} <AgentStatusBadge status={agent.status} />
                  </DialogTitle>
                  <span className="text-xs text-muted-foreground">{agent.shortRole}</span>
                </div>
              </div>
              <DialogDescription className="pt-2 leading-relaxed">{agent.description}</DialogDescription>
            </DialogHeader>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
              <Stat label="Last run" value={formatRelative(agent.lastRun)} />
              <Stat label="Avg. processing" value={formatDuration(agent.avgProcessingMs)} />
              <Stat label="Investigations" value={agent.investigationsHandled} />
              <Stat label="Reports produced" value={agent.reportsProduced} />
            </dl>

            {agent.inputs.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Receives input from: <span className="text-foreground">{agent.inputs.map((i) => AGENT_NAMES[i]).join(", ")}</span>
              </p>
            )}

            <Tabs defaultValue="activity">
              <TabsList>
                <TabsTrigger value="activity">Activity history</TabsTrigger>
                <TabsTrigger value="errors">
                  Recent errors{agent.errors.length > 0 && ` (${agent.errors.length})`}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="activity">
                <Log entries={agent.activity} empty="No activity recorded." />
              </TabsContent>
              <TabsContent value="errors">
                <Log entries={agent.errors} empty="No errors in the last 24 hours." tone="error" />
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-3 py-2.5">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium tabular">{value}</dd>
    </div>
  );
}

function Log({ entries, empty, tone }: { entries: AgentLogEntry[]; empty: string; tone?: "error" }) {
  if (!entries.length) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {entries.map((e, i) => (
        <li key={`${e.time}-${i}`} className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className={tone === "error" ? "text-sm text-negative" : "text-sm"}>
            {e.assetId ? (
              <Link href={`/investigations/${e.assetId}`} className="hover:text-violet">
                {e.message}
              </Link>
            ) : (
              e.message
            )}
          </span>
          <time dateTime={e.time} className="text-xs text-muted-foreground">
            {formatDateTime(e.time)}
          </time>
        </li>
      ))}
    </ul>
  );
}
