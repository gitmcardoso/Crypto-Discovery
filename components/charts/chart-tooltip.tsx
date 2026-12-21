"use client";

export const CHART_COLORS = {
  primary: "#8b5cf6",
  violet: "#a78bfa",
  positive: "#22c55e",
  negative: "#ef4444",
  warning: "#f59e0b",
  muted: "#52525b",
  grid: "#27272f",
  axis: "#71717a",
} as const;

export const AXIS_PROPS = {
  stroke: CHART_COLORS.axis,
  fontSize: 11,
  tickLine: false,
  axisLine: false,
} as const;

interface TooltipEntry {
  name?: string | number;
  value?: number | string | (number | string)[] | null;
  color?: string;
  fill?: string;
  stroke?: string;
  dataKey?: string | number | ((obj: unknown) => unknown);
}

export function ChartTooltip({
  active,
  payload,
  label,
  format,
  valueFormatter,
  showKeys,
  hideKeys,
}: {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: string | number;
  format?: (v: number, key: string) => string;
  valueFormatter?: (v: number) => string;
  showKeys?: string[];
  hideKeys?: string[];
}) {
  if (!active || !payload?.length) return null;
  const entries = payload.filter((p) => {
    const key = String(p.dataKey);
    if (showKeys && !showKeys.includes(key)) return false;
    if (hideKeys?.includes(key)) return false;
    return p.value !== null && p.value !== undefined;
  });
  if (!entries.length) return null;
  const fmt = (v: number, key: string) => (format ? format(v, key) : valueFormatter ? valueFormatter(v) : v.toLocaleString("en-US"));

  return (
    <div className="glass min-w-36 rounded-lg border border-border px-3 py-2 text-xs shadow-xl">
      {label !== undefined && <p className="mb-1.5 font-medium text-foreground">{label}</p>}
      <ul className="flex flex-col gap-1">
        {entries.map((p) => (
          <li key={String(p.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-sm"
                style={{ backgroundColor: p.color && p.color !== "#fff" ? p.color : p.stroke ?? p.fill }}
                aria-hidden
              />
              {p.name}
            </span>
            <span className="font-medium tabular text-foreground">
              {typeof p.value === "number" ? fmt(p.value, String(p.dataKey)) : String(p.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
