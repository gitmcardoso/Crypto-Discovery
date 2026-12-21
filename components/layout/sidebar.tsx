"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Database, Settings } from "lucide-react";
import { NAV_ITEMS, isActive } from "@/lib/navigation";
import { useAgents } from "@/hooks/use-data";
import { DATA_SOURCE } from "@/services/client";
import { StatusDot } from "@/components/shared/status-dot";
import { cn } from "@/lib/utils";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: agents } = useAgents();
  const healthy = agents?.filter((a) => a.status !== "error" && a.status !== "warning").length ?? 0;
  const degraded = agents ? agents.length - healthy : 0;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-5">
        <span className="flex size-7 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/40">
          <span className="size-2.5 rotate-45 rounded-[2px] bg-primary" aria-hidden />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">Crypto Discovery</span>
          <span className="text-[11px] text-muted-foreground">AI-Powered Market Intelligence</span>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent text-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                  )}
                >
                  {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" aria-hidden />}
                  <Icon className={cn("size-4", active ? "text-violet" : "")} aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-background/40 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Database className="size-3.5" aria-hidden /> Data source
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <StatusDot tone={DATA_SOURCE === "live" ? "positive" : "violet"} pulse />
              {DATA_SOURCE === "live" ? "Live API" : "Demo dataset"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Agents</span>
            <span className="flex items-center gap-1.5 font-medium tabular">
              <StatusDot tone={degraded ? "warning" : "positive"} />
              {agents ? `${healthy}/${agents.length} healthy` : "Checking…"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-semibold">AR</span>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-medium">Analyst Researcher</span>
            <span className="truncate text-xs text-muted-foreground">Research workspace</span>
          </div>
          <Link
            href="/settings"
            onClick={onNavigate}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            aria-label="Settings"
          >
            <Settings className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
