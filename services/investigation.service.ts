import { request } from "@/services/client";
import { MOCK_ASSETS } from "@/mocks/assets";
import { MOCK_HISTORY } from "@/mocks/history";
import { buildInvestigation } from "@/mocks/investigations";
import type { HistoryRecord, Investigation } from "@/types";

export const investigationService = {
  getInvestigation: (assetId: string) =>
    request<Investigation | null>(`/investigations/${assetId}`, () => {
      const asset = MOCK_ASSETS.find((a) => a.id === assetId);
      return asset ? buildInvestigation(asset) : null;
    }),

  listHistory: () => request<HistoryRecord[]>("/history", () => MOCK_HISTORY),
};
