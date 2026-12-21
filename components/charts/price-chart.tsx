"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel, ErrorState } from "@/components/shared/panel";
import { Segmented } from "@/components/shared/segmented";
import { DemoBadge } from "@/components/shared/badges";
import { Skeleton } from "@/components/ui/skeleton";
import { AXIS_PROPS, CHART_COLORS, ChartTooltip } from "@/components/charts/chart-tooltip";
import { useCandles } from "@/hooks/use-data";
import { macd, rollingVolatility, rsi, sma } from "@/lib/indicators";
import { formatCompact, formatPrice } from "@/lib/format";
import { periodsPerYear } from "@/mocks/series";
import type { Candle, PriceRange } from "@/types";

const RANGES = [
  { value: "1h", label: "1H" },
  { value: "4h", label: "4H" },
  { value: "1d", label: "1D" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
] as const;

const INDICATORS = [
  { value: "volume", label: "Volume" },
  { value: "rsi", label: "RSI" },
  { value: "macd", label: "MACD" },
  { value: "volatility", label: "Hist. Vol" },
] as const;
type Indicator = (typeof INDICATORS)[number]["value"];

function tickLabel(ts: number, range: PriceRange) {
  const d = new Date(ts * 1000);
  if (range === "7d" || range === "30d") return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
}

function buildRows(candles: Candle[], range: PriceRange) {
  const closes = candles.map((c) => c.close);
  const ma20 = sma(closes, 20);
  const ma50 = sma(closes, 50);
  const r = rsi(closes, 14);
  const m = macd(closes);
  const vol = rollingVolatility(closes, 20, periodsPerYear(range));
  return candles.map((c, i) => ({
    label: tickLabel(c.time, range),
    open: c.open,
    close: c.close,
    high: c.high,
    low: c.low,
    range: [c.low, c.high] as [number, number],
    up: c.close >= c.open,
    volume: c.volume,
    ma20: ma20[i],
    ma50: ma50[i],
    rsi: r[i],
    macd: m[i].macd,
    signal: m[i].signal,
    histogram: m[i].histogram,
    volatility: vol[i],
  }));
}
type Row = ReturnType<typeof buildRows>[number];

interface CandleShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: Row;
}

function CandleShape({ x = 0, y = 0, width = 0, height = 0, payload }: CandleShapeProps) {
  if (!payload) return null;
  const { open, close, high, low, up } = payload;
  const span = high - low || 1;
  const pxPerUnit = height / span;
  const bodyTop = y + (high - Math.max(open, close)) * pxPerUnit;
  const bodyHeight = Math.max(1, Math.abs(open - close) * pxPerUnit);
  const color = up ? CHART_COLORS.positive : CHART_COLORS.negative;
  const cx = x + width / 2;
  const bodyWidth = Math.max(1.5, width * 0.7);
  return (
    <g>
      <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
      <rect x={cx - bodyWidth / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} fill={color} rx={0.5} />
    </g>
  );
}

const priceFmt = (v: number) => formatPrice(v).replace("$", "");

export function PriceChart({ assetId, symbol }: { assetId: string; symbol: string }) {
  const [range, setRange] = useState<PriceRange>("1d");
  const [mode, setMode] = useState<"candles" | "line">("candles");
  const [indicator, setIndicator] = useState<Indicator>("volume");
  const [showMA, setShowMA] = useState(true);
  const { data, error, isLoading, mutate } = useCandles(assetId, range);
  const rows = useMemo(() => (data ? buildRows(data, range) : []), [data, range]);

  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          {symbol} price <DemoBadge />
        </span>
      }
      description="Synthetic reference series. Moving averages: 20 and 50 periods."
      actions={
        <>
          <Segmented
            label="Chart type"
            value={mode}
            onChange={setMode}
            options={[
              { value: "candles", label: "Candles" },
              { value: "line", label: "Line" },
            ]}
          />
          <Segmented label="Price range" value={range} onChange={setRange} options={RANGES} />
        </>
      }
    >
      {error ? (
        <ErrorState onRetry={() => mutate()} />
      ) : isLoading && !data ? (
        <Skeleton className="h-[420px] w-full" />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => setShowMA((s) => !s)}
              aria-pressed={showMA}
              className="flex items-center gap-3 rounded-md px-1 hover:text-foreground"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} /> MA 20
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: CHART_COLORS.warning }} /> MA 50
              </span>
              <span className="text-[11px] underline-offset-2 hover:underline">{showMA ? "Hide" : "Show"}</span>
            </button>
          </div>

          <div className="h-72 w-full md:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} syncId="price">
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={32} />
                <YAxis {...AXIS_PROPS} domain={["auto", "auto"]} tickFormatter={priceFmt} width={64} orientation="right" />
                <Tooltip
                  content={<ChartTooltip valueFormatter={(v) => formatPrice(v)} hideKeys={["range", "up", "volume", "rsi", "macd", "signal", "histogram", "volatility"]} />}
                  cursor={{ stroke: CHART_COLORS.grid }}
                />
                {mode === "candles" ? (
                  <Bar dataKey="range" name="Range" shape={<CandleShape />} isAnimationActive={false} />
                ) : (
                  <Line type="monotone" dataKey="close" name="Close" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} isAnimationActive={false} />
                )}
                {showMA && (
                  <>
                    <Line type="monotone" dataKey="ma20" name="MA 20" stroke={CHART_COLORS.violet} strokeWidth={1.25} dot={false} connectNulls isAnimationActive={false} />
                    <Line type="monotone" dataKey="ma50" name="MA 50" stroke={CHART_COLORS.warning} strokeWidth={1.25} dot={false} connectNulls isAnimationActive={false} />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
            <span className="text-xs font-medium text-muted-foreground">Indicator</span>
            <Segmented label="Indicator" value={indicator} onChange={setIndicator} options={INDICATORS} />
          </div>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} syncId="price">
                <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" hide />
                {indicator === "volume" && (
                  <>
                    <YAxis {...AXIS_PROPS} width={64} orientation="right" tickFormatter={(v) => formatCompact(v, "")} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => formatCompact(v, "")} showKeys={["volume"]} />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                    <Bar dataKey="volume" name="Volume" isAnimationActive={false}>
                      {rows.map((r, i) => (
                        <Cell key={i} fill={r.up ? CHART_COLORS.positive : CHART_COLORS.negative} fillOpacity={0.55} />
                      ))}
                    </Bar>
                  </>
                )}
                {indicator === "rsi" && (
                  <>
                    <YAxis {...AXIS_PROPS} width={64} orientation="right" domain={[0, 100]} ticks={[30, 70]} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => v.toFixed(1)} showKeys={["rsi"]} />} />
                    <ReferenceLine y={70} stroke={CHART_COLORS.negative} strokeDasharray="3 3" strokeOpacity={0.6} />
                    <ReferenceLine y={30} stroke={CHART_COLORS.positive} strokeDasharray="3 3" strokeOpacity={0.6} />
                    <Line type="monotone" dataKey="rsi" name="RSI (14)" stroke={CHART_COLORS.violet} strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                  </>
                )}
                {indicator === "macd" && (
                  <>
                    <YAxis {...AXIS_PROPS} width={64} orientation="right" tickFormatter={(v) => v.toExponential(0)} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => v.toPrecision(3)} showKeys={["macd", "signal", "histogram"]} />} />
                    <ReferenceLine y={0} stroke={CHART_COLORS.grid} />
                    <Bar dataKey="histogram" name="Histogram" isAnimationActive={false}>
                      {rows.map((r, i) => (
                        <Cell key={i} fill={r.histogram >= 0 ? CHART_COLORS.positive : CHART_COLORS.negative} fillOpacity={0.5} />
                      ))}
                    </Bar>
                    <Line type="monotone" dataKey="macd" name="MACD" stroke={CHART_COLORS.primary} strokeWidth={1.5} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="signal" name="Signal" stroke={CHART_COLORS.warning} strokeWidth={1.25} dot={false} isAnimationActive={false} />
                  </>
                )}
                {indicator === "volatility" && (
                  <>
                    <YAxis {...AXIS_PROPS} width={64} orientation="right" tickFormatter={(v) => `${Math.round(v)}%`} />
                    <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v.toFixed(1)}%`} showKeys={["volatility"]} />} />
                    <Line type="monotone" dataKey="volatility" name="Realized vol (20, ann.)" stroke={CHART_COLORS.warning} strokeWidth={1.5} dot={false} connectNulls isAnimationActive={false} />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </Panel>
  );
}
