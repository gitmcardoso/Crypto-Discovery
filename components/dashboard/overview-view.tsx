"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StatStrip } from "@/components/dashboard/stat-strip";
import { AnomalyChart } from "@/components/charts/anomaly-chart";
import { AgentActivity } from "@/components/dashboard/agent-activity";
import { SystemActivity } from "@/components/dashboard/system-activity";
import { AssetTable } from "@/components/discovery/asset-table";
import { Panel, ErrorState, LoadingRows, PageIntro } from "@/components/shared/panel";
import { DemoBadge } from "@/components/shared/badges";
import { useAssets, useOverviewStats } from "@/hooks/use-data";

export function OverviewView() {
  const { data: stats, isLoading } = useOverviewStats();
  const { data: assets, error, isLoading: assetsLoading, mutate } = useAssets();
  const recent = assets ? [...assets].sort((a, b) => b.discoveredAt.localeCompare(a.discoveredAt)).slice(0, 7) : [];

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="System overview"
        description="What the agents are monitoring, investigating and reporting. Discoveries describe unusual activity — they are not trading signals."
        actions={<DemoBadge />}
      />

      <StatStrip
        loading={isLoading}
        stats={[
          { label: "Assets monitored", value: stats?.monitored ?? "—", hint: "Small-cap universe", info: "Symbols tracked by the Data Collector in the demo universe." },
          { label: "Under investigation", value: stats?.underInvestigation ?? "—", hint: "Open investigations" },
          { label: "Investigations completed", value: stats?.completed ?? "—", hint: "Last 30 days" },
          {
            label: "Agents operational",
            value: stats ? `${stats.agentsOperational}/${stats.agentsTotal}` : "—",
            hint: "Excluding agents in error",
          },
          { label: "Recent alerts", value: stats?.recentAlerts ?? "—", hint: "Last 24 hours", tone: "warning" },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <AnomalyChart />
        </div>
        <SystemActivity limit={7} />
      </div>

      <Panel
        title="Recent discoveries"
        description="Click a row to open its investigation."
        actions={
          <Link href="/discovery" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            All discoveries <ArrowUpRight className="size-3.5" />
          </Link>
        }
      >
        {error ? (
          <ErrorState onRetry={() => mutate()} />
        ) : assetsLoading ? (
          <LoadingRows rows={7} />
        ) : (
          <AssetTable
            caption="Recent discoveries"
            assets={recent}
            columns={["asset", "price", "change", "volume", "relVolume", "volatility", "status", "discovered"]}
          />
        )}
      </Panel>

      <AgentActivity />
    </div>
  );
}
