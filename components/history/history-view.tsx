"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Lock, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Panel, EmptyState, ErrorState, LoadingRows, PageIntro } from "@/components/shared/panel";
import { DemoBadge, DiscoveryStatusBadge, Pill } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { useHistory } from "@/hooks/use-data";
import { AGENT_NAMES, HISTORY_TYPE_LABELS } from "@/lib/labels";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { HistoryRecord, HistoryRecordType } from "@/types";

const TYPES = Object.keys(HISTORY_TYPE_LABELS) as HistoryRecordType[];

export function HistoryView() {
  const { data, error, isLoading, mutate } = useHistory();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<HistoryRecordType | "all">("all");

  const rows = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data
      .filter((r) => (type === "all" || r.type === type) && (!q || r.title.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)))
      .sort((a, b) => b.time.localeCompare(a.time));
  }, [data, query, type]);

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="History"
        description="Append-only audit log of discoveries, agent reports and Orchestrator decisions. Records are never edited."
        actions={<DemoBadge />}
      />
      <Panel
        title={<span className="tabular">{rows.length} records</span>}
        actions={
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search records"
                aria-label="Search history records"
                className="h-8 w-52 pl-8"
              />
            </div>
            <Select value={type} onValueChange={(v) => setType((v ?? "all") as HistoryRecordType | "all")}>
              <SelectTrigger size="sm" className="w-48" aria-label="Filter by record type">
                <SelectValue>{(v: string) => (v === "all" ? "All record types" : HISTORY_TYPE_LABELS[v as HistoryRecordType])}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All record types</SelectItem>
                {TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {HISTORY_TYPE_LABELS[t]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        bodyClassName="p-0 md:p-0"
      >
        {error ? (
          <ErrorState onRetry={() => mutate()} />
        ) : isLoading ? (
          <div className="p-4">
            <LoadingRows rows={10} />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState title="No records found" description="Try a different search or record type." />
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {rows.map((r) => (
              <HistoryRow key={r.id} record={r} />
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

function HistoryRow({ record }: { record: HistoryRecord }) {
  const [open, setOpen] = useState(false);
  const id = `hist-${record.id}`;
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 md:px-5"
      >
        <AgentIcon id={record.agentId} size="sm" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium">{record.title}</span>
            <Pill tone="muted">{HISTORY_TYPE_LABELS[record.type]}</Pill>
          </span>
          <span className="truncate text-xs text-muted-foreground">{record.summary}</span>
        </div>
        <span className="hidden sm:block">{record.status && <DiscoveryStatusBadge status={record.status} />}</span>
        <time dateTime={record.time} className="hidden w-32 shrink-0 text-right text-xs text-muted-foreground tabular md:block">
          {formatDateTime(record.time)}
        </time>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div id={id} className="flex flex-col gap-3 bg-muted/20 px-4 py-4 md:px-5 md:pl-14">
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">Recorded by</dt>
              <dd className="text-sm">{AGENT_NAMES[record.agentId]}</dd>
            </div>
            {record.details.map((d) => (
              <div key={d.label} className="flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">{d.label}</dt>
                <dd className="text-sm">{d.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {record.reportHash ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                <Lock className="size-3" aria-hidden /> sha {record.reportHash}
              </span>
            ) : (
              <span />
            )}
            {record.assetId && (
              <Link href={`/investigations/${record.assetId}`} className="text-xs font-medium text-violet hover:underline">
                Open investigation
              </Link>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
