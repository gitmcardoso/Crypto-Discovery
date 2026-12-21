"use client";

import { useMemo, useState } from "react";
import { Panel, ErrorState, LoadingRows, PageIntro, EmptyState } from "@/components/shared/panel";
import { Segmented } from "@/components/shared/segmented";
import { DemoBadge } from "@/components/shared/badges";
import { AssetTable } from "@/components/discovery/asset-table";
import { useAssets } from "@/hooks/use-data";

const VIEWS = [
  { value: "open", label: "Open" },
  { value: "attention", label: "Needs attention" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All" },
] as const;
type View = (typeof VIEWS)[number]["value"];

export function InvestigationsList() {
  const { data, error, isLoading, mutate } = useAssets();
  const [view, setView] = useState<View>("open");

  const rows = useMemo(() => {
    if (!data) return [];
    const filtered = data.filter((a) => {
      if (view === "open") return a.status !== "archived";
      if (view === "attention") return a.status === "conflicting" || a.status === "high_risk";
      if (view === "archived") return a.status === "archived";
      return true;
    });
    return filtered.sort((a, b) => b.discoveredAt.localeCompare(a.discoveredAt));
  }, [data, view]);

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="Investigations"
        description="Every discovery opens an investigation. Specialist agents report independently; the Orchestrator consolidates."
        actions={<DemoBadge />}
      />
      <Panel
        title={<span className="tabular">{rows.length} investigations</span>}
        actions={<Segmented label="Investigation view" value={view} onChange={setView} options={VIEWS} />}
      >
        {error ? (
          <ErrorState onRetry={() => mutate()} />
        ) : isLoading ? (
          <LoadingRows rows={8} />
        ) : rows.length === 0 ? (
          <EmptyState title="Nothing here" description="No investigations match this view." />
        ) : (
          <AssetTable
            caption="Investigations"
            assets={rows}
            columns={["asset", "price", "change", "relVolume", "liquidity", "status", "discovered"]}
          />
        )}
      </Panel>
    </div>
  );
}
