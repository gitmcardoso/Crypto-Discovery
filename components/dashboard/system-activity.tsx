"use client";

import Link from "next/link";
import { Panel, ErrorState, LoadingRows, EmptyState } from "@/components/shared/panel";
import { StatusDot, type Tone } from "@/components/shared/status-dot";
import { useEvents } from "@/hooks/use-data";
import { AGENT_NAMES } from "@/lib/labels";
import { formatRelative, formatTime } from "@/lib/format";
import type { SystemEventType } from "@/types";

const EVENT_TONE: Record<SystemEventType, Tone> = {
  asset_identified: "violet",
  technical_started: "muted",
  research_completed: "positive",
  risk_flagged: "negative",
  investigation_closed: "positive",
  report_submitted: "violet",
  investigation_discarded: "muted",
  source_sync: "muted",
};

export function SystemActivity({ limit = 9 }: { limit?: number }) {
  const { data, error, isLoading, mutate } = useEvents();

  return (
    <Panel
      title="System activity"
      description="Recent pipeline events, newest first."
      actions={
        <Link href="/history" className="text-xs text-muted-foreground hover:text-foreground">
          View history
        </Link>
      }
    >
      {error ? (
        <ErrorState onRetry={() => mutate()} />
      ) : isLoading || !data ? (
        <LoadingRows rows={6} />
      ) : data.length === 0 ? (
        <EmptyState title="No events yet" />
      ) : (
        <ol className="relative flex flex-col">
          {data.slice(0, limit).map((ev, i, arr) => (
            <li key={ev.id} className="relative flex gap-3 pb-4 last:pb-0">
              {i < arr.length - 1 && <span className="absolute left-[3.5px] top-4 h-full w-px bg-border" aria-hidden />}
              <StatusDot tone={EVENT_TONE[ev.type]} className="mt-1.5" pulse={i === 0} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {ev.assetId ? (
                  <Link href={`/investigations/${ev.assetId}`} className="text-sm leading-snug hover:text-violet">
                    {ev.message}
                  </Link>
                ) : (
                  <span className="text-sm leading-snug">{ev.message}</span>
                )}
                <span className="text-xs text-muted-foreground">
                  {AGENT_NAMES[ev.agentId]} · <time dateTime={ev.time} title={formatTime(ev.time)}>{formatRelative(ev.time)}</time>
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
