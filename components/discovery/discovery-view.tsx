"use client";

import { useMemo, useState } from "react";
import { Info, Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Panel, EmptyState, ErrorState, LoadingRows, PageIntro } from "@/components/shared/panel";
import { DemoBadge } from "@/components/shared/badges";
import { AssetTable, type SortKey } from "@/components/discovery/asset-table";
import { FilterPanel } from "@/components/discovery/filter-panel";
import { applyFilters, countActive, DEFAULT_FILTERS, type DiscoveryFilters } from "@/components/discovery/filters";
import { useAssets } from "@/hooks/use-data";

export function DiscoveryView() {
  const { data, error, isLoading, mutate } = useAssets();
  const [filters, setFilters] = useState<DiscoveryFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "relativeVolume", dir: "desc" });
  const [sheetOpen, setSheetOpen] = useState(false);

  const set = (patch: Partial<DiscoveryFilters>) => setFilters((f) => ({ ...f, ...patch }));

  const rows = useMemo(() => {
    if (!data) return [];
    const filtered = applyFilters(data, filters);
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      // Unavailable market caps always sort last, regardless of direction.
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === "string" && typeof bv === "string") return av.localeCompare(bv) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }, [data, filters, sort]);

  const onSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));

  const active = countActive(filters);

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="Discovery"
        description="Assets the Discovery Scanner flagged for unusual activity. Each one is a question to investigate, not a recommendation."
        actions={<DemoBadge />}
      />

      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-muted-foreground"
      >
        <Info className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden />
        <p className="text-pretty">
          <span className="font-medium text-foreground">Price movement, activity and liquidity are separate signals.</span>{" "}
          A large percentage gain on thin liquidity is a risk observation, not an opportunity. Missing market cap or supply
          data is shown as unavailable and never estimated.
        </p>
      </div>

      <div className="flex gap-6">
        <aside className="hidden w-64 shrink-0 lg:block" aria-label="Filters">
          <div className="sticky top-20 max-h-[calc(100svh-6rem)] overflow-y-auto rounded-xl border border-border bg-card p-4">
            <FilterPanel filters={filters} set={set} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <Panel
            title={
              <span className="tabular">
                {data ? `${rows.length} of ${data.length} assets` : "Assets"}
              </span>
            }
            actions={
              <>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                  <Input
                    type="search"
                    value={filters.query}
                    onChange={(e) => set({ query: e.target.value })}
                    placeholder="Search symbol or name"
                    aria-label="Search by symbol or name"
                    className="h-8 w-56 pl-8"
                  />
                </div>
                <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setSheetOpen(true)}>
                  <SlidersHorizontal /> Filters{active > 0 && ` (${active})`}
                </Button>
              </>
            }
          >
            {error ? (
              <ErrorState onRetry={() => mutate()} />
            ) : isLoading ? (
              <LoadingRows rows={10} />
            ) : rows.length === 0 ? (
              <EmptyState
                title="No assets match these filters"
                description="Widen the filters or clear the search to see more of the monitored universe."
                action={
                  <Button variant="outline" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)}>
                    Clear all
                  </Button>
                }
              />
            ) : (
              <AssetTable
                caption="Discovered assets"
                assets={rows}
                sort={sort}
                onSort={onSort}
                columns={["asset", "price", "marketCap", "change", "volume", "relVolume", "volatility", "liquidity", "status", "discovered"]}
              />
            )}
          </Panel>
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-80 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">
            <FilterPanel filters={filters} set={set} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
