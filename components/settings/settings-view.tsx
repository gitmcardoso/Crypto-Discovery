"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Panel, PageIntro } from "@/components/shared/panel";
import { DemoBadge } from "@/components/shared/badges";
import { Segmented } from "@/components/shared/segmented";
import { AgentIcon } from "@/components/agents/agent-icon";
import { AGENT_NAMES } from "@/lib/labels";
import type { AgentId } from "@/types";

const AGENTS = Object.keys(AGENT_NAMES) as AgentId[];

interface Settings {
  relVolumeThreshold: number;
  minVolume: number;
  window: "1h" | "4h" | "24h";
  enabled: Record<AgentId, boolean>;
  notifyConflicts: boolean;
  notifyHighRisk: boolean;
  notifyErrors: boolean;
}

const DEFAULTS: Settings = {
  relVolumeThreshold: 3,
  minVolume: 1,
  window: "4h",
  enabled: Object.fromEntries(AGENTS.map((a) => [a, true])) as Record<AgentId, boolean>,
  notifyConflicts: true,
  notifyHighRisk: true,
  notifyErrors: false,
};

export function SettingsView() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const set = (patch: Partial<Settings>) => setS((p) => ({ ...p, ...patch }));
  const dirty = JSON.stringify(s) !== JSON.stringify(DEFAULTS);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageIntro
        title="Settings"
        description="Detection thresholds and agent configuration. Changes apply to this demo session only and are not persisted."
        actions={<DemoBadge />}
      />

      <Panel title="Discovery thresholds" description="When the Discovery Scanner opens a new investigation.">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="relvol">Relative volume threshold</Label>
              <span className="text-sm font-medium tabular">{s.relVolumeThreshold.toFixed(1)}×</span>
            </div>
            <Slider
              id="relvol"
              min={1.5}
              max={10}
              step={0.5}
              value={[s.relVolumeThreshold]}
              onValueChange={(v) => set({ relVolumeThreshold: Array.isArray(v) ? v[0] : v })}
              aria-label="Relative volume threshold"
            />
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="minvol">Minimum 24h volume</Label>
              <span className="text-sm font-medium tabular">${s.minVolume}M</span>
            </div>
            <Slider
              id="minvol"
              min={0.5}
              max={25}
              step={0.5}
              value={[s.minVolume]}
              onValueChange={(v) => set({ minVolume: Array.isArray(v) ? v[0] : v })}
              aria-label="Minimum 24 hour volume"
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <Label>Default observation window</Label>
            <Segmented
              label="Default observation window"
              value={s.window}
              onChange={(window) => set({ window })}
              options={[
                { value: "1h", label: "1H" },
                { value: "4h", label: "4H" },
                { value: "24h", label: "24H" },
              ]}
            />
          </div>
        </div>
      </Panel>

      <Panel title="Agents" description="Disabled agents are skipped; the Orchestrator notes their absence in every summary.">
        <ul className="flex flex-col divide-y divide-border">
          {AGENTS.map((id) => {
            const locked = id === "orchestrator" || id === "data-collector";
            return (
              <li key={id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <AgentIcon id={id} size="sm" />
                <Label htmlFor={`agent-${id}`} className="flex-1">
                  {AGENT_NAMES[id]}
                  {locked && <span className="ml-2 text-xs font-normal text-muted-foreground">Required</span>}
                </Label>
                <Switch
                  id={`agent-${id}`}
                  checked={s.enabled[id]}
                  disabled={locked}
                  onCheckedChange={(c) => set({ enabled: { ...s.enabled, [id]: c } })}
                />
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="Notifications">
        <div className="flex flex-col gap-4">
          <Toggle id="n-conf" label="Conflicting evidence between agents" checked={s.notifyConflicts} onChange={(notifyConflicts) => set({ notifyConflicts })} />
          <Toggle id="n-risk" label="High-risk classification" checked={s.notifyHighRisk} onChange={(notifyHighRisk) => set({ notifyHighRisk })} />
          <Toggle id="n-err" label="Agent errors" checked={s.notifyErrors} onChange={(notifyErrors) => set({ notifyErrors })} />
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button variant="outline" disabled={!dirty} onClick={() => setS(DEFAULTS)}>
          Restore defaults
        </Button>
      </div>
    </div>
  );
}

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
