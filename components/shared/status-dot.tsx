import { cn } from "@/lib/utils";

export type Tone = "positive" | "negative" | "warning" | "violet" | "muted";

const TONE_BG: Record<Tone, string> = {
  positive: "bg-positive",
  negative: "bg-negative",
  warning: "bg-warning",
  violet: "bg-violet",
  muted: "bg-muted-foreground",
};

export function StatusDot({ tone, pulse, className }: { tone: Tone; pulse?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden>
      {pulse && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-50", TONE_BG[tone])} />}
      <span className={cn("relative inline-flex size-2 rounded-full", TONE_BG[tone])} />
    </span>
  );
}
