import { cn } from "@/lib/utils";

export function confidenceLabel(v: number) {
  return v >= 0.7 ? "High" : v >= 0.45 ? "Medium" : "Low";
}

export function ConfidenceMeter({ value, compact }: { value: number; compact?: boolean }) {
  const pct = Math.round(value * 100);
  const label = confidenceLabel(value);
  return (
    <div className={cn("flex items-center gap-2", compact && "hidden sm:flex")} aria-label={`Estimated confidence ${pct}%, ${label}`}>
      {!compact && <span className="text-xs text-muted-foreground">Estimated confidence</span>}
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className={cn("h-2.5 w-1 rounded-sm", i < Math.round(value * 10) ? "bg-primary" : "bg-muted")} />
        ))}
      </span>
      <span className="text-xs font-medium tabular">
        {pct}% <span className="text-muted-foreground">{label}</span>
      </span>
    </div>
  );
}
