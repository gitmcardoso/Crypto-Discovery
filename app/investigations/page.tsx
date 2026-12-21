import type { Metadata } from "next";
import { InvestigationsList } from "@/components/investigations/investigations-list";

export const metadata: Metadata = { title: "Investigations" };

export default function Page() {
  return <InvestigationsList />;
}
