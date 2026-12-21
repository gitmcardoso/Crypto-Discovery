"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { InfoTip } from "@/components/shared/panel";
import { LIQUIDITY_LABELS, STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { DiscoveryStatus, LiquidityStatus, QuotePair } from "@/types";
import { DEFAULT_FILTERS, countActive, type DiscoveryFilters } from "@/components/discovery/filters";

type Setter = (patch: Partial<DiscoveryFilters>) => void;

function ChipGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-md border px-2 py-1 text-xs transition-colors",
              active
                ? "border-primary/50 bg-primary/15 text-foreground"
                : "border-border text-muted-foreground hover:border-muted-foreground/40 hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function CheckList<T extends string>({
  name,
  selected,
  options,
  onChange,
}: {
  name: string;
  selected: T[];
  options: { value: T; label: string }[];
  onChange: (v: T[]) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        const checked = selected.includes(o.value);
        return (
          <label key={o.value} htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              id={id}
              checked={checked}
              onCheckedChange={(c) => onChange(c ? [...selected, o.value] : selected.filter((s) => s !== o.value))}
            />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

function Group({ title, info, children }: { title: string; info?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5 border-b border-border pb-4 last:border-0 last:pb-0">
      <legend className="mb-2.5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {title}
        {info && <InfoTip label={`About ${title}`}>{info}</InfoTip>}
      </legend>
      {children}
    </fieldset>
  );
}

const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as DiscoveryStatus[]).map((s) => ({ value: s, label: STATUS_LABELS[s] }));
const LIQ_OPTIONS = (Object.keys(LIQUIDITY_LABELS) as LiquidityStatus[]).map((l) => ({ value: l, label: LIQUIDITY_LABELS[l] }));
const PAIR_OPTIONS: { value: QuotePair; label: string }[] = ["USDT", "USDC", "BTC", "ETH"].map((p) => ({
  value: p as QuotePair,
  label: p,
}));

export function FilterPanel({ filters, set }: { filters: DiscoveryFilters; set: Setter }) {
  const active = countActive(filters);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">
          Filters{active > 0 && <span className="ml-1.5 text-xs font-normal text-violet">{active} active</span>}
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={!active}
          onClick={() => set({ ...DEFAULT_FILTERS, query: filters.query })}
        >
          Reset
        </Button>
      </div>

      <Group title="Discovery status">
        <CheckList name="status" selected={filters.statuses} options={STATUS_OPTIONS} onChange={(statuses) => set({ statuses })} />
      </Group>

      <Group title="Observation window">
        <ChipGroup
          label="Observation window"
          value={filters.window}
          onChange={(window) => set({ window })}
          options={[
            { value: "any", label: "Any" },
            { value: "1h", label: "1H" },
            { value: "4h", label: "4H" },
            { value: "24h", label: "24H" },
            { value: "7d", label: "7D" },
          ]}
        />
      </Group>

      <Group title="Market cap" info="Only assets with reliable circulating supply have a market cap. Others are listed as unavailable — never estimated.">
        <ChipGroup
          label="Market cap"
          value={filters.marketCap}
          onChange={(marketCap) => set({ marketCap })}
          options={[
            { value: "any", label: "Any" },
            { value: "lt10m", label: "< $10M" },
            { value: "10to50m", label: "$10–50M" },
            { value: "gt50m", label: "> $50M" },
            { value: "unavailable", label: "Unavailable" },
          ]}
        />
      </Group>

      <Group title="24h volume">
        <ChipGroup
          label="Minimum 24h volume"
          value={filters.minVolume}
          onChange={(minVolume) => set({ minVolume })}
          options={[
            { value: 0, label: "Any" },
            { value: 1_000_000, label: "≥ $1M" },
            { value: 5_000_000, label: "≥ $5M" },
            { value: 20_000_000, label: "≥ $20M" },
          ]}
        />
      </Group>

      <Group title="24h change">
        <ChipGroup
          label="24h change"
          value={filters.change}
          onChange={(change) => set({ change })}
          options={[
            { value: "any", label: "Any" },
            { value: "up", label: "Up" },
            { value: "down", label: "Down" },
            { value: "gt20", label: "> +20%" },
            { value: "ltm10", label: "< −10%" },
          ]}
        />
      </Group>

      <Group title="Volatility" info="Annualized realized volatility. Extreme values often coincide with thin liquidity.">
        <ChipGroup
          label="Maximum volatility"
          value={filters.maxVolatility}
          onChange={(maxVolatility) => set({ maxVolatility })}
          options={[
            { value: "any", label: "Any" },
            { value: "150", label: "≤ 150%" },
            { value: "100", label: "≤ 100%" },
          ]}
        />
      </Group>

      <Group title="Liquidity">
        <CheckList name="liq" selected={filters.liquidity} options={LIQ_OPTIONS} onChange={(liquidity) => set({ liquidity })} />
      </Group>

      <Group title="Trading pair">
        <CheckList name="pair" selected={filters.pairs} options={PAIR_OPTIONS} onChange={(pairs) => set({ pairs })} />
      </Group>
    </div>
  );
}
