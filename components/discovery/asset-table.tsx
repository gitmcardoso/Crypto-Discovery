"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DiscoveryStatusBadge, LiquidityBadge } from "@/components/shared/badges";
import { InfoTip } from "@/components/shared/panel";
import { formatCompact, formatMultiplier, formatPercent, formatPrice, formatRelative, UNAVAILABLE } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Asset } from "@/types";

export type ColumnKey =
  | "asset"
  | "price"
  | "marketCap"
  | "change"
  | "volume"
  | "relVolume"
  | "volatility"
  | "liquidity"
  | "status"
  | "discovered";

export type SortKey = "relativeVolume" | "volume24h" | "change24h" | "marketCap" | "discoveredAt";

const COLUMN_DEFS: Record<ColumnKey, { label: string; align?: "right"; sortKey?: SortKey; info?: string; hideBelow?: string }> = {
  asset: { label: "Asset" },
  price: { label: "Price", align: "right", info: "Reference price from the demo dataset, quoted in the pair currency." },
  marketCap: { label: "Market Cap", align: "right", sortKey: "marketCap", info: "Shown only when circulating supply is reliably sourced." },
  change: { label: "24h Change", align: "right", sortKey: "change24h" },
  volume: { label: "24h Volume", align: "right", sortKey: "volume24h" },
  relVolume: { label: "Relative Volume", align: "right", sortKey: "relativeVolume", info: "Current volume divided by the 30-day average for the same window. Measures activity, not direction." },
  volatility: { label: "Volatility", align: "right", info: "Annualized realized volatility." },
  liquidity: { label: "Liquidity" },
  status: { label: "Status" },
  discovered: { label: "Identified", align: "right", sortKey: "discoveredAt" },
};

export function AssetTable({
  assets,
  columns,
  sort,
  onSort,
  caption,
}: {
  assets: Asset[];
  columns: ColumnKey[];
  sort?: { key: SortKey; dir: "asc" | "desc" };
  onSort?: (key: SortKey) => void;
  caption: string;
}) {
  const router = useRouter();

  return (
    <div className="-mx-4 overflow-x-auto md:-mx-5">
      <Table className="min-w-[860px]">
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((c) => {
              const def = COLUMN_DEFS[c];
              const sortable = def.sortKey && onSort;
              const activeSort = sort && def.sortKey === sort.key;
              return (
                <TableHead
                  key={c}
                  className={cn("h-9 text-xs font-medium text-muted-foreground first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5", def.align === "right" && "text-right")}
                  aria-sort={activeSort ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
                >
                  <span className={cn("inline-flex items-center gap-1", def.align === "right" && "flex-row-reverse")}>
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => onSort(def.sortKey!)}
                        className={cn("inline-flex items-center gap-1 hover:text-foreground", activeSort && "text-foreground")}
                      >
                        {def.label}
                        {activeSort ? (
                          sort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />
                        ) : (
                          <ArrowUpDown className="size-3 opacity-50" />
                        )}
                      </button>
                    ) : (
                      def.label
                    )}
                    {def.info && <InfoTip label={`About ${def.label}`}>{def.info}</InfoTip>}
                  </span>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((a) => (
            <TableRow
              key={a.id}
              className="cursor-pointer"
              onClick={() => router.push(`/investigations/${a.id}`)}
            >
              {columns.map((c) => (
                <TableCell
                  key={c}
                  className={cn("py-3 text-sm first:pl-4 last:pr-4 md:first:pl-5 md:last:pr-5", COLUMN_DEFS[c].align === "right" && "text-right tabular")}
                >
                  <Cell column={c} asset={a} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Cell({ column, asset: a }: { column: ColumnKey; asset: Asset }) {
  switch (column) {
    case "asset":
      return (
        <Link
          href={`/investigations/${a.id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-3 outline-none focus-visible:underline"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] font-semibold text-violet ring-1 ring-border">
            {a.symbol.slice(0, 3)}
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-medium">{a.name}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {a.symbol}/{a.pair}
            </span>
          </span>
        </Link>
      );
    case "price":
      return <span>{formatPrice(a.price)}</span>;
    case "marketCap":
      return a.marketCap === null ? (
        <span className="text-xs text-muted-foreground">{UNAVAILABLE}</span>
      ) : (
        <span>{formatCompact(a.marketCap)}</span>
      );
    case "change":
      return <span className={a.change24h >= 0 ? "text-positive" : "text-negative"}>{formatPercent(a.change24h)}</span>;
    case "volume":
      return <span>{formatCompact(a.volume24h)}</span>;
    case "relVolume":
      return <RelVolume value={a.relativeVolume} />;
    case "volatility":
      return <span className={cn(a.volatility > 150 && "text-warning")}>{a.volatility}%</span>;
    case "liquidity":
      return <LiquidityBadge liquidity={a.liquidity} />;
    case "status":
      return <DiscoveryStatusBadge status={a.status} />;
    case "discovered":
      return <span className="text-xs text-muted-foreground">{formatRelative(a.discoveredAt)}</span>;
  }
}

function RelVolume({ value }: { value: number }) {
  const pct = Math.min(100, (value / 12) * 100);
  return (
    <span className="inline-flex items-center justify-end gap-2">
      <span className="hidden h-1 w-14 overflow-hidden rounded-full bg-muted sm:block" aria-hidden>
        <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </span>
      <span className="font-medium">{formatMultiplier(value)}</span>
    </span>
  );
}
