import { request } from "@/services/client";
import { MOCK_ASSETS } from "@/mocks/assets";
import { MOCK_EVENTS, MOCK_NOTIFICATIONS } from "@/mocks/events";
import { MOCK_AGENTS } from "@/mocks/agents";
import { buildAnomalySeries } from "@/mocks/series";
import type { Asset, AnomalyPoint, ChartRange, Notification, OverviewStats, SystemEvent } from "@/types";

export const discoveryService = {
  listAssets: () => request<Asset[]>("/discovery/assets", () => MOCK_ASSETS),

  getAsset: (id: string) =>
    request<Asset | null>(`/discovery/assets/${id}`, () => MOCK_ASSETS.find((a) => a.id === id) ?? null),

  getAnomalySeries: (range: ChartRange) =>
    request<AnomalyPoint[]>(`/discovery/anomalies?range=${range}`, () => buildAnomalySeries(range)),

  getOverviewStats: () =>
    request<OverviewStats>("/overview/stats", () => ({
      monitored: 412,
      underInvestigation: MOCK_ASSETS.filter((a) => a.status !== "archived").length,
      completed: 41,
      agentsOperational: MOCK_AGENTS.filter((a) => a.status !== "error").length,
      agentsTotal: MOCK_AGENTS.length,
      recentAlerts: MOCK_EVENTS.filter((e) => e.type === "risk_flagged").length + 2,
    })),

  listEvents: () => request<SystemEvent[]>("/events", () => MOCK_EVENTS),

  listNotifications: () => request<Notification[]>("/notifications", () => MOCK_NOTIFICATIONS),
};
