import { DEMO_NOW, MINUTE, HOUR, DAY } from "@/lib/demo-clock";
import { createRng, gaussian } from "@/lib/seeded";
import type { AnomalyPoint, Asset, Candle, ChartRange, MarketPoint, PriceRange } from "@/types";

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function labelFor(ts: number, range: ChartRange) {
  const d = new Date(ts);
  if (range === "1h" || range === "24h") return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  if (range === "7d") return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${pad(d.getUTCHours())}h`;
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const RANGE_SPEC: Record<ChartRange, { points: number; step: number; scale: number }> = {
  "1h": { points: 12, step: 5 * MINUTE, scale: 0.4 },
  "24h": { points: 24, step: HOUR, scale: 1 },
  "7d": { points: 28, step: 6 * HOUR, scale: 3 },
  "30d": { points: 30, step: DAY, scale: 8 },
};

export function buildAnomalySeries(range: ChartRange): AnomalyPoint[] {
  const { points, step, scale } = RANGE_SPEC[range];
  const rng = createRng(`anomaly-${range}`);
  return Array.from({ length: points }, (_, i) => {
    const ts = DEMO_NOW - (points - 1 - i) * step;
    const wave = Math.sin(i / 3.2) * 0.35 + 1;
    const lateSurge = i > points * 0.75 ? 1.6 : 1;
    const unusual = Math.max(1, Math.round((6 + rng() * 9) * wave * lateSurge * scale));
    const flagged = Math.max(0, Math.round(unusual * (0.18 + rng() * 0.22)));
    return { label: labelFor(ts, range), unusual, flagged };
  });
}

const PRICE_SPEC: Record<PriceRange, { candles: number; stepMs: number }> = {
  "1h": { candles: 60, stepMs: MINUTE },
  "4h": { candles: 48, stepMs: 5 * MINUTE },
  "1d": { candles: 96, stepMs: 15 * MINUTE },
  "7d": { candles: 168, stepMs: HOUR },
  "30d": { candles: 120, stepMs: 6 * HOUR },
};

export function periodsPerYear(range: PriceRange) {
  return (365 * DAY) / PRICE_SPEC[range].stepMs;
}

export function buildCandles(asset: Asset, range: PriceRange): Candle[] {
  const { candles, stepMs } = PRICE_SPEC[range];
  const rng = createRng(`${asset.id}-${range}`);
  const perStepVol = (asset.volatility / 100) / Math.sqrt((365 * DAY) / stepMs);
  const totalDrift = Math.log(1 + asset.change24h / 100);
  const surgeStart = Math.floor(candles * 0.7);
  const raw: Omit<Candle, "time" | "volume">[] = [];
  let price = 1;
  for (let i = 0; i < candles; i++) {
    const drift = i >= surgeStart ? totalDrift / (candles - surgeStart) : 0;
    const shock = gaussian(rng) * perStepVol * (i >= surgeStart ? 1.6 : 1);
    const open = price;
    const close = open * Math.exp(drift + shock);
    const wick = Math.abs(gaussian(rng)) * perStepVol * 0.6;
    raw.push({
      open,
      close,
      high: Math.max(open, close) * (1 + wick),
      low: Math.min(open, close) * (1 - wick),
    });
    price = close;
  }
  const factor = asset.price / raw[raw.length - 1].close;
  const baseVolume = asset.volume24h / asset.relativeVolume / ((DAY / stepMs) || 1);
  const endTs = Math.floor(DEMO_NOW / 1000);
  return raw.map((c, i) => {
    const surge = i >= surgeStart ? asset.relativeVolume * (0.6 + rng() * 0.8) : 0.6 + rng() * 0.8;
    return {
      time: endTs - (candles - 1 - i) * (stepMs / 1000),
      open: c.open * factor,
      high: c.high * factor,
      low: c.low * factor,
      close: c.close * factor,
      volume: Math.max(1, baseVolume * surge),
    };
  });
}

export function buildMarketSeries(range: ChartRange): MarketPoint[] {
  const { points, step } = RANGE_SPEC[range];
  const rng = createRng(`market-${range}`);
  let vol = 72;
  return Array.from({ length: points }, (_, i) => {
    const ts = DEMO_NOW - (points - 1 - i) * step;
    vol = Math.max(35, vol + gaussian(rng) * 4 + (i > points * 0.7 ? 1.5 : 0));
    const advancers = Math.round(180 + gaussian(rng) * 35 + (i > points * 0.7 ? 25 : 0));
    return {
      label: labelFor(ts, range),
      volume: Math.round((820 + rng() * 380) * (i > points * 0.7 ? 1.3 : 1)),
      volatility: Number(vol.toFixed(1)),
      advancers,
      decliners: 412 - advancers - Math.round(20 + rng() * 15),
    };
  });
}
