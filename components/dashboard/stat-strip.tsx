"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { InfoTip } from "@/components/shared/panel";
import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  info?: string;
  tone?: "default" | "warning" | "negative" | "positive";
}

export function StatStrip({ stats, loading, columns = 5 }: { stats: Stat[]; loading?: boolean; columns?: 4 | 5 | 6 }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3",
        columns === 4 && "lg:grid-cols-4",
        columns === 5 && "lg:grid-cols-5",
        columns === 6 && "lg:grid-cols-6",
      )}
    >
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-2 bg-card p-4 md:p-5">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {s.label}
            {s.info && <InfoTip label={`About ${s.label}`}>{s.info}</InfoTip>}
          </span>
          {loading ? (
            <Skeleton className="h-7 w-20" />
          ) : (
            <span
              className={cn(
                "text-2xl font-semibold tracking-tight tabular",
                s.tone === "warning" && "text-warning",
                s.tone === "negative" && "text-negative",
                s.tone === "positive" && "text-positive",
              )}
            >
              {s.value}
            </span>
          )}
          {s.hint && <span className="text-xs text-muted-foreground">{s.hint}</span>}
        </div>
      ))}
    </div>
  );
}
