import type { Metadata } from "next";
import { MarketView } from "@/components/market/market-view";

export const metadata: Metadata = { title: "Market Intelligence" };

export default function Page() {
  return <MarketView />;
}
