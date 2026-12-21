import {
  Activity,
  BarChart3,
  Bot,
  Gauge,
  History,
  LayoutDashboard,
  Radar,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/discovery", label: "Discovery", icon: Radar },
  { href: "/investigations", label: "Investigations", icon: Search },
  { href: "/agents", label: "Agent Center", icon: Bot },
  { href: "/market", label: "Market Intelligence", icon: BarChart3 },
  { href: "/performance", label: "Performance", icon: Gauge },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const ACTIVITY_ICON = Activity;

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function titleFor(pathname: string): { title: string; crumbs: { label: string; href?: string }[] } {
  const item = [...NAV_ITEMS].reverse().find((n) => isActive(pathname, n.href)) ?? NAV_ITEMS[0];
  const crumbs: { label: string; href?: string }[] = [{ label: "Crypto Discovery", href: "/" }];
  if (item.href !== "/") crumbs.push({ label: item.label, href: item.href });
  const rest = pathname.slice(item.href.length).split("/").filter(Boolean);
  if (rest.length) crumbs.push({ label: decodeURIComponent(rest[rest.length - 1]).replace(/^demo-/, "").toUpperCase() });
  else crumbs[crumbs.length - 1] = { label: item.label };
  return { title: item.label, crumbs };
}
