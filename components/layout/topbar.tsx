"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, FlaskConical, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { StatusDot } from "@/components/shared/status-dot";
import { useAgents, useNotifications } from "@/hooks/use-data";
import { titleFor } from "@/lib/navigation";
import { formatRelative, formatTime } from "@/lib/format";
import { DEMO_NOW } from "@/lib/demo-clock";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const SEVERITY_TONE = { info: "violet", warning: "warning", critical: "negative" } as const;

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { crumbs, title } = titleFor(pathname);
  const { data: agents } = useAgents();
  const { data: notifications } = useNotifications();
  const errors = agents?.filter((a) => a.status === "error").length ?? 0;
  const warnings = agents?.filter((a) => a.status === "warning").length ?? 0;
  const systemTone = errors ? "negative" : warnings ? "warning" : "positive";
  const systemLabel = errors ? "Degraded" : warnings ? "Operational · warnings" : "All systems operational";

  return (
    <header className="glass sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border px-4 md:px-6 lg:px-8">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenMenu} aria-label="Open navigation">
        <Menu />
      </Button>

      <div className="flex min-w-0 flex-col justify-center">
        <nav aria-label="Breadcrumb" className="hidden md:block">
          <ol className="flex items-center gap-1 text-[11px] text-muted-foreground">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3" aria-hidden />}
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="hover:text-foreground">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="truncate text-sm font-semibold tracking-tight md:text-base">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <span className="hidden items-center gap-2 rounded-md border border-border px-2.5 py-1 text-xs text-muted-foreground xl:flex" />
            }
          >
            <StatusDot tone={systemTone} pulse />
            {systemLabel}
          </TooltipTrigger>
          <TooltipContent>
            {agents ? `${agents.length - errors - warnings} healthy, ${warnings} warning, ${errors} error` : "Checking agents"}
          </TooltipContent>
        </Tooltip>

        <span className="hidden text-xs text-muted-foreground tabular md:inline">
          Updated {formatTime(new Date(DEMO_NOW).toISOString())} UTC
        </span>

        <Tooltip>
          <TooltipTrigger
            render={
              <span className="flex items-center gap-1.5 rounded-md bg-primary/15 px-2 py-1 text-[11px] font-semibold tracking-wider text-violet ring-1 ring-primary/40" />
            }
          >
            <FlaskConical className="size-3.5" aria-hidden />
            SIMULATION
          </TooltipTrigger>
          <TooltipContent>Research and simulation only. No orders are sent and no credentials are requested.</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${notifications?.length ?? 0})`} />}
          >
            <Bell />
            {!!notifications?.length && (
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-primary" aria-hidden />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {notifications?.length ? (
              notifications.map((n) => (
                <DropdownMenuItem
                  key={n.id}
                  className="flex items-start gap-2.5 py-2"
                  onClick={() => n.href && router.push(n.href)}
                >
                  <StatusDot tone={SEVERITY_TONE[n.severity]} className="mt-1.5" />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-medium">{n.title}</span>
                    <span className="text-xs text-muted-foreground">{n.description}</span>
                    <span className={cn("text-[11px] text-muted-foreground")}>{formatRelative(n.time)}</span>
                  </span>
                </DropdownMenuItem>
              ))
            ) : (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">No notifications</p>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
