import { request } from "@/services/client";
import { MOCK_AGENTS } from "@/mocks/agents";
import type { Agent } from "@/types";

export const agentsService = {
  listAgents: () => request<Agent[]>("/agents", () => MOCK_AGENTS),
};
