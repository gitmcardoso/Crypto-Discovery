import { request } from "@/services/client";
import { MOCK_ASSETS } from "@/mocks/assets";
import { buildCandles, buildMarketSeries } from "@/mocks/series";
import type { Candle, ChartRange, MarketPoint, PriceRange } from "@/types";

export const marketService = {
  getCandles: (assetId: string, range: PriceRange) =>
    request<Candle[]>(`/market/${assetId}/candles?range=${range}`, () => {
      const asset = MOCK_ASSETS.find((a) => a.id === assetId);
      return asset ? buildCandles(asset, range) : [];
    }),

  getMarketSeries: (range: ChartRange) =>
    request<MarketPoint[]>(`/market/overview?range=${range}`, () => buildMarketSeries(range)),
};
