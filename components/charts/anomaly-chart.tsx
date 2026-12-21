"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel, ErrorState } from "@/components/shared/panel";
import { Segmented } from "@/components/shared/segmented";
import { DemoBadge } from "@/components/shared/badges";
import { Skeleton } from "@/components/ui/skeleton";
import { AXIS_PROPS, CHART_COLORS, ChartTooltip } from "@/components/charts/chart-tooltip";
import { useAnomalySeries } from "@/hooks/use-data";
import type { ChartRange } from "@/types";

const RANGES = [
  { value: "1h", label: "1H" },
  { value: "24h", label: "24H" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
] as const;

export function AnomalyChart() {
  const [range, setRange] = useState<ChartRange>("24h");
  const { data, error, isLoading, mutate } = useAnomalySeries(range);
  const total = data?.reduce((s, p) => s + p.unusual, 0) ?? 0;
  const flagged = data?.reduce((s, p) => s + p.flagged, 0) ?? 0;

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          Unusual activity over time <DemoBadge />
        </span>
      }
      description="Assets crossing the relative-activity threshold, and the subset escalated to investigation."
      actions={<Segmented label="Time range" value={range} onChange={setRange} options={RANGES} />}
    >
      <div className="mb-4 flex flex-wrap gap-6 text-xs">
        <Legend color={CHART_COLORS.primary} label="Unusual activity" value={total} />
        <Legend color={CHART_COLORS.violet} label="Escalated to investigation" value={flagged} dashed />
      </div>
      <div className="h-64 w-full md:h-72">
        {error ? (
          <ErrorState onRetry={() => mutate()} />
        ) : isLoading && !data ? (
          <Skeleton className="size-full" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="anomFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={24} />
              <YAxis {...AXIS_PROPS} allowDecimals={false} width={40} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: CHART_COLORS.grid }} />
              <Area
                type="monotone"
                dataKey="unusual"
                name="Unusual activity"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                fill="url(#anomFill)"
                animationDuration={600}
              />
              <Area
                type="monotone"
                dataKey="flagged"
                name="Escalated"
                stroke={CHART_COLORS.violet}
                strokeWidth={1.5}
                strokeDasharray="4 3"
                fill="transparent"
                animationDuration={600}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}

function Legend({ color, label, value, dashed }: { color: string; label: string; value: number; dashed?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <span
          className="h-0.5 w-4 rounded-full"
          style={dashed ? { backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` } : { backgroundColor: color }}
          aria-hidden
        />
        {label}
      </span>
      <span className="text-lg font-semibold tabular">{value}</span>
    </div>
  );
}
