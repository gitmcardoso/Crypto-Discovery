import { Brain, Database, LineChart, Newspaper, Radar, ShieldAlert, ShieldQuestion, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AgentId } from "@/types";

export const AGENT_ICONS: Record<AgentId, LucideIcon> = {
  "data-collector": Database,
  "discovery-scanner": Radar,
  "technical-analyst": LineChart,
  "market-researcher": Newspaper,
  "risk-analyst": ShieldAlert,
  skeptic: ShieldQuestion,
  orchestrator: Brain,
};

export function AgentIcon({ id, className, size = "md" }: { id: AgentId; className?: string; size?: "sm" | "md" | "lg" }) {
  const Icon = AGENT_ICONS[id];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-primary/10 text-violet ring-1 ring-inset ring-primary/25",
        size === "sm" && "size-6 rounded-md",
        size === "md" && "size-8",
        size === "lg" && "size-10",
        className,
      )}
    >
      <Icon className={size === "sm" ? "size-3.5" : size === "lg" ? "size-5" : "size-4"} aria-hidden />
    </span>
  );
}
