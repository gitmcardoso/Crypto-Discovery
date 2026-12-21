"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoBadge, DiscoveryStatusBadge, LiquidityBadge } from "@/components/shared/badges";
import { EmptyState, ErrorState, InfoTip } from "@/components/shared/panel";
import { PriceChart } from "@/components/charts/price-chart";
import { AgentReportCard } from "@/components/investigations/agent-report-card";
import { EvidenceTimeline } from "@/components/investigations/evidence-timeline";
import { InvestigationSummary } from "@/components/investigations/investigation-summary";
import { useAsset, useInvestigation } from "@/hooks/use-data";
import { formatCompact, formatDateTime, formatMultiplier, formatPercent, formatPrice, UNAVAILABLE } from "@/lib/format";
import { cn } from "@/lib/utils";

export function InvestigationView({ id }: { id: string }) {
  const asset = useAsset(id);
  const inv = useInvestigation(id);

  if (asset.error || inv.error) return <ErrorState onRetry={() => (asset.mutate(), inv.mutate())} />;
  if (asset.isLoading || inv.isLoading) return <LoadingDetail />;
  if (!asset.data || !inv.data)
    return (
      <EmptyState
        title="Investigation not found"
        description="This asset is not part of the monitored universe."
        action={
          <Link href="/discovery" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Back to Discovery
          </Link>
        }
      />
    );

  const a = asset.data;
  const i = inv.data;

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <Link href="/investigations" className="inline-flex w-fit items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" aria-hidden /> All investigations
      </Link>

      <header className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-violet ring-1 ring-border">
              {a.symbol.slice(0, 3)}
            </span>
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">{a.name}</h1>
                <span className="font-mono text-sm text-muted-foreground">
                  {a.symbol}/{a.pair}
                </span>
                <DiscoveryStatusBadge status={i.status} />
              </div>
              <span className="font-mono text-xs text-muted-foreground">ID {a.id}</span>
            </div>
          </div>
          <div className="flex flex-col items-start gap-1 md:items-end">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-semibold tracking-tight tabular">{formatPrice(a.price)}</span>
              <span className={cn("text-sm font-medium tabular", a.change24h >= 0 ? "text-positive" : "text-negative")}>
                {formatPercent(a.change24h)} 24h
              </span>
            </div>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              Reference price · updated <time dateTime={i.updatedAt}>{formatDateTime(i.updatedAt)}</time>
              <DemoBadge />
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
          <Metric label="Market cap" value={a.marketCap === null ? UNAVAILABLE : formatCompact(a.marketCap)} muted={a.marketCap === null} />
          <Metric label="24h volume" value={formatCompact(a.volume24h)} />
          <Metric label="Relative volume" value={formatMultiplier(a.relativeVolume)} info="Activity vs. 30-day average. Not a directional signal." />
          <Metric label="Volatility (ann.)" value={`${a.volatility}%`} />
          <Metric label="Spread" value={a.spreadBps === null ? UNAVAILABLE : `${a.spreadBps} bps`} muted={a.spreadBps === null} />
          <Metric label="Liquidity" value={<LiquidityBadge liquidity={a.liquidity} />} />
        </dl>
      </header>

      <InvestigationSummary summary={i.summary} />

      <PriceChart assetId={a.id} symbol={a.symbol} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section aria-labelledby="reports-title" className="flex flex-col gap-3 xl:col-span-3">
          <div className="flex items-baseline justify-between">
            <h2 id="reports-title" className="text-sm font-semibold">
              Agent reports
            </h2>
            <span className="text-xs text-muted-foreground">{i.reports.length} reports · immutable once submitted</span>
          </div>
          {i.reports.map((r, idx) => (
            <AgentReportCard key={r.agentId} report={r} defaultOpen={idx === 0} />
          ))}
        </section>
        <div className="xl:col-span-2">
          <EvidenceTimeline events={i.timeline} />
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, info, muted }: { label: string; value: React.ReactNode; info?: string; muted?: boolean }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3">
      <dt className="flex items-center gap-1 text-xs text-muted-foreground">
        {label}
        {info && <InfoTip label={`About ${label}`}>{info}</InfoTip>}
      </dt>
      <dd className={cn("text-sm font-medium tabular", muted && "text-xs font-normal text-muted-foreground")}>{value}</dd>
    </div>
  );
}

function LoadingDetail() {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6" aria-busy="true">
      <Skeleton className="h-44 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-[480px] w-full rounded-xl" />
    </div>
  );
}
