import type { Asset, DiscoveryStatus, LiquidityStatus, ObservationWindow, QuotePair } from "@/types";

export interface DiscoveryFilters {
  query: string;
  marketCap: "any" | "lt10m" | "10to50m" | "gt50m" | "unavailable";
  minVolume: 0 | 1_000_000 | 5_000_000 | 20_000_000;
  change: "any" | "up" | "down" | "gt20" | "ltm10";
  maxVolatility: "any" | "100" | "150";
  liquidity: LiquidityStatus[];
  window: ObservationWindow | "any";
  statuses: DiscoveryStatus[];
  pairs: QuotePair[];
}

export const DEFAULT_FILTERS: DiscoveryFilters = {
  query: "",
  marketCap: "any",
  minVolume: 0,
  change: "any",
  maxVolatility: "any",
  liquidity: [],
  window: "any",
  statuses: [],
  pairs: [],
};

export function countActive(f: DiscoveryFilters) {
  let n = 0;
  if (f.marketCap !== "any") n++;
  if (f.minVolume) n++;
  if (f.change !== "any") n++;
  if (f.maxVolatility !== "any") n++;
  if (f.window !== "any") n++;
  n += f.liquidity.length ? 1 : 0;
  n += f.statuses.length ? 1 : 0;
  n += f.pairs.length ? 1 : 0;
  return n;
}

export function applyFilters(assets: Asset[], f: DiscoveryFilters) {
  const q = f.query.trim().toLowerCase();
  return assets.filter((a) => {
    if (q && !a.symbol.toLowerCase().includes(q) && !a.name.toLowerCase().includes(q)) return false;
    switch (f.marketCap) {
      case "lt10m":
        if (a.marketCap === null || a.marketCap >= 10e6) return false;
        break;
      case "10to50m":
        if (a.marketCap === null || a.marketCap < 10e6 || a.marketCap > 50e6) return false;
        break;
      case "gt50m":
        if (a.marketCap === null || a.marketCap <= 50e6) return false;
        break;
      case "unavailable":
        if (a.marketCap !== null) return false;
        break;
    }
    if (a.volume24h < f.minVolume) return false;
    if (f.change === "up" && a.change24h <= 0) return false;
    if (f.change === "down" && a.change24h >= 0) return false;
    if (f.change === "gt20" && a.change24h <= 20) return false;
    if (f.change === "ltm10" && a.change24h >= -10) return false;
    if (f.maxVolatility !== "any" && a.volatility > Number(f.maxVolatility)) return false;
    if (f.liquidity.length && !f.liquidity.includes(a.liquidity)) return false;
    if (f.window !== "any" && a.observationWindow !== f.window) return false;
    if (f.statuses.length && !f.statuses.includes(a.status)) return false;
    if (f.pairs.length && !f.pairs.includes(a.pair)) return false;
    return true;
  });
}
