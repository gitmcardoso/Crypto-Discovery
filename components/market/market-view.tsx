"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Panel, ErrorState, PageIntro } from "@/components/shared/panel";
import { Segmented } from "@/components/shared/segmented";
import { DemoBadge } from "@/components/shared/badges";
import { AXIS_PROPS, CHART_COLORS, ChartTooltip } from "@/components/charts/chart-tooltip";
import { useAssets, useMarketSeries } from "@/hooks/use-data";
import { LIQUIDITY_LABELS } from "@/lib/labels";
import type { ChartRange, LiquidityStatus } from "@/types";

const RANGES = [
  { value: "24h", label: "24H" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
] as const;

export function MarketView() {
  const [range, setRange] = useState<ChartRange>("24h");
  const series = useMarketSeries(range);
  const assets = useAssets();

  const liquidityMix = useMemo(() => {
    const counts: Record<LiquidityStatus, number> = { deep: 0, moderate: 0, thin: 0, unknown: 0 };
    assets.data?.forEach((a) => counts[a.liquidity]++);
    return (Object.keys(counts) as LiquidityStatus[]).map((k) => ({ label: LIQUIDITY_LABELS[k], count: counts[k] }));
  }, [assets.data]);

  const pairMix = useMemo(() => {
    const counts = new Map<string, number>();
    assets.data?.forEach((a) => counts.set(a.pair, (counts.get(a.pair) ?? 0) + 1));
    return [...counts.entries()].map(([label, count]) => ({ label, count }));
  }, [assets.data]);

  const chart = (node: React.ReactNode) =>
    series.error ? (
      <ErrorState onRetry={() => series.mutate()} />
    ) : !series.data ? (
      <Skeleton className="h-56 w-full" />
    ) : (
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {node as React.ReactElement}
        </ResponsiveContainer>
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="Market Intelligence"
        description="Context for the monitored universe — the backdrop against which unusual activity is judged."
        actions={
          <>
            <DemoBadge />
            <Segmented label="Time range" value={range} onChange={setRange} options={RANGES} />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel title="Aggregate volume" description="Total monitored volume, $M per interval.">
          {chart(
            <AreaChart data={series.data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="vol-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={24} />
              <YAxis {...AXIS_PROPS} width={44} />
              <Tooltip content={<ChartTooltip valueFormatter={(v) => `$${v}M`} />} />
              <Area type="monotone" dataKey="volume" name="Volume" stroke={CHART_COLORS.primary} fill="url(#vol-fill)" strokeWidth={2} />
            </AreaChart>,
          )}
        </Panel>

        <Panel title="Universe volatility" description="Median annualized realized volatility across monitored assets.">
          {chart(
            <LineChart data={series.data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={24} />
              <YAxis {...AXIS_PROPS} width={44} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v.toFixed(1)}%`} />} />
              <Line type="monotone" dataKey="volatility" name="Volatility" stroke={CHART_COLORS.warning} strokeWidth={2} dot={false} />
            </LineChart>,
          )}
        </Panel>

        <Panel title="Market breadth" description="Assets advancing vs. declining per interval.">
          {chart(
            <BarChart data={series.data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={24} />
              <YAxis {...AXIS_PROPS} width={44} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
              <Bar dataKey="advancers" name="Advancing" stackId="b" fill={CHART_COLORS.positive} fillOpacity={0.7} />
              <Bar dataKey="decliners" name="Declining" stackId="b" fill={CHART_COLORS.negative} fillOpacity={0.7} radius={[2, 2, 0, 0]} />
            </BarChart>,
          )}
        </Panel>

        <Panel title="Discovered assets by liquidity" description="Thin and unknown liquidity dominate early-stage discoveries.">
          {assets.error ? (
            <ErrorState onRetry={() => assets.mutate()} />
          ) : !assets.data ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="flex flex-col gap-5">
              <Distribution rows={liquidityMix} />
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">By quote pair</span>
                <Distribution rows={pairMix} />
              </div>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}

function Distribution({ rows }: { rows: { label: string; count: number }[] }) {
  const total = rows.reduce((s, r) => s + r.count, 0) || 1;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-3 text-sm">
          <span className="w-24 shrink-0 text-muted-foreground">{r.label}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(r.count / total) * 100}%` }} />
          </span>
          <span className="w-8 text-right tabular">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}
