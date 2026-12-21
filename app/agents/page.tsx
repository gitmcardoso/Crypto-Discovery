import { Suspense } from "react";
import type { Metadata } from "next";
import { AgentCenter } from "@/components/agents/agent-center";

export const metadata: Metadata = { title: "Agent Center" };

export default function Page() {
  return (
    <Suspense>
      <AgentCenter />
    </Suspense>
  );
}
