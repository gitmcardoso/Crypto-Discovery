"use client";

import useSWR from "swr";
import { discoveryService } from "@/services/discovery.service";
import { investigationService } from "@/services/investigation.service";
import { agentsService } from "@/services/agents.service";
import { marketService } from "@/services/market.service";
import { performanceService } from "@/services/performance.service";
import type { ChartRange, PriceRange } from "@/types";

const opts = { revalidateOnFocus: false };

export const useAssets = () => useSWR("assets", discoveryService.listAssets, opts);
export const useAsset = (id: string) => useSWR(["asset", id], () => discoveryService.getAsset(id), opts);
export const useOverviewStats = () => useSWR("overview-stats", discoveryService.getOverviewStats, opts);
export const useAnomalySeries = (range: ChartRange) =>
  useSWR(["anomalies", range], () => discoveryService.getAnomalySeries(range), { ...opts, keepPreviousData: true });
export const useEvents = () => useSWR("events", discoveryService.listEvents, opts);
export const useNotifications = () => useSWR("notifications", discoveryService.listNotifications, opts);

export const useInvestigation = (id: string) =>
  useSWR(["investigation", id], () => investigationService.getInvestigation(id), opts);
export const useHistory = () => useSWR("history", investigationService.listHistory, opts);

export const useAgents = () => useSWR("agents", agentsService.listAgents, opts);

export const useCandles = (id: string, range: PriceRange) =>
  useSWR(["candles", id, range], () => marketService.getCandles(id, range), { ...opts, keepPreviousData: true });
export const useMarketSeries = (range: ChartRange) =>
  useSWR(["market", range], () => marketService.getMarketSeries(range), { ...opts, keepPreviousData: true });

export const usePerformance = () => useSWR("performance", performanceService.getBundle, opts);
