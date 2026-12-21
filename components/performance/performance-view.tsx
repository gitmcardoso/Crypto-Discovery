"use client";

import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ReferenceLine, ZAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Panel, ErrorState, PageIntro } from "@/components/shared/panel";
import { DemoBadge } from "@/components/shared/badges";
import { AgentIcon } from "@/components/agents/agent-icon";
import { AXIS_PROPS, CHART_COLORS, ChartTooltip } from "@/components/charts/chart-tooltip";
import { usePerformance } from "@/hooks/use-data";
import { AGENT_NAMES } from "@/lib/labels";

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function PerformanceView() {
  const { data, error, mutate } = usePerformance();

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6">
      <PageIntro
        title="Performance"
        description="How well past hypotheses held up. Measures the quality of discovery and calibration — not trading returns."
        actions={<DemoBadge />}
      />

      {error ? (
        <ErrorState onRetry={() => mutate()} />
      ) : !data ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3 xl:grid-cols-6">
            <Kpi label="Total discoveries" value={data.summary.totalDiscoveries.toLocaleString("en-US")} />
            <Kpi label="Confirmed" value={data.summary.confirmed.toLocaleString("en-US")} tone="positive" />
            <Kpi label="False positives" value={data.summary.falsePositives.toLocaleString("en-US")} tone="negative" />
            <Kpi label="Inconclusive" value={data.summary.inconclusive.toLocaleString("en-US")} />
            <Kpi label="Median lead time" value={`${data.summary.avgLeadTimeHours}h`} />
            <Kpi label="Calibration error" value={data.summary.calibrationError.toFixed(3)} hint="Expected calibration error. Lower is better." />
          </dl>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel title="Precision & recall" description="Monthly, across all confirmed outcomes.">
              <ChartBox>
                <LineChart data={data.accuracy} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" {...AXIS_PROPS} />
                  <YAxis {...AXIS_PROPS} width={40} domain={[0, 1]} tickFormatter={pct} />
                  <Tooltip content={<ChartTooltip valueFormatter={pct} />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="precision" name="Precision" stroke={CHART_COLORS.primary} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="recall" name="Recall" stroke={CHART_COLORS.positive} strokeWidth={2} dot={false} />
                </LineChart>
              </ChartBox>
            </Panel>

            <Panel title="Hypothesis outcomes" description="What happened to each month's discoveries.">
              <ChartBox>
                <BarChart data={data.hypotheses} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" {...AXIS_PROPS} />
                  <YAxis {...AXIS_PROPS} width={40} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.4 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="confirmed" name="Confirmed" stackId="h" fill={CHART_COLORS.positive} />
                  <Bar dataKey="inconclusive" name="Inconclusive" stackId="h" fill={CHART_COLORS.muted} />
                  <Bar dataKey="falsePositive" name="False positive" stackId="h" fill={CHART_COLORS.negative} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ChartBox>
            </Panel>

            <Panel title="Confidence calibration" description="Stated confidence vs. observed frequency. Points on the diagonal are well calibrated.">
              <ChartBox>
                <ScatterChart margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="predicted" name="Stated" {...AXIS_PROPS} domain={[0, 1]} tickFormatter={pct} />
                  <YAxis type="number" dataKey="observed" name="Observed" {...AXIS_PROPS} width={40} domain={[0, 1]} tickFormatter={pct} />
                  <ZAxis type="number" dataKey="count" range={[40, 260]} name="Samples" />
                  <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke={CHART_COLORS.axis} strokeDasharray="4 4" />
                  <Tooltip content={<ChartTooltip format={(v, k) => (k === "count" ? String(v) : pct(v))} />} />
                  <Scatter data={data.calibration} fill={CHART_COLORS.violet} name="Bucket" />
                </ScatterChart>
              </ChartBox>
            </Panel>

            <Panel title="False positive causes" description="Why discoveries that looked unusual turned out not to be.">
              <ul className="flex flex-col gap-3">
                {[...data.falsePositives]
                  .sort((a, b) => b.count - a.count)
                  .map((c, _i, arr) => (
                    <li key={c.cause} className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-sm">
                        <span>{c.cause}</span>
                        <span className="tabular text-muted-foreground">{c.count}</span>
                      </div>
                      <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <span className="block h-full rounded-full bg-negative/70" style={{ width: `${(c.count / arr[0].count) * 100}%` }} />
                      </span>
                    </li>
                  ))}
              </ul>
            </Panel>
          </div>

          <Panel title="Agent performance" bodyClassName="p-0 md:p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4 md:pl-5">Agent</TableHead>
                  <TableHead className="text-right">Precision</TableHead>
                  <TableHead className="text-right">Calibration</TableHead>
                  <TableHead className="pr-4 text-right md:pr-5">Reports</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.agents.map((a) => (
                  <TableRow key={a.agentId}>
                    <TableCell className="pl-4 md:pl-5">
                      <span className="flex items-center gap-2.5">
                        <AgentIcon id={a.agentId} size="sm" />
                        {AGENT_NAMES[a.agentId]}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular">{pct(a.precision)}</TableCell>
                    <TableCell className="text-right tabular">{pct(a.calibration)}</TableCell>
                    <TableCell className="pr-4 text-right tabular md:pr-5">{a.reports.toLocaleString("en-US")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>

          <Panel title="Historical simulations" description="Replays of the agent pipeline over past periods. Hypothesis hit rates, not P&L." bodyClassName="p-0 md:p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4 md:pl-5">Simulation</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Hypotheses</TableHead>
                  <TableHead className="text-right">Confirmed</TableHead>
                  <TableHead className="text-right">Hit rate</TableHead>
                  <TableHead className="pr-4 text-right md:pr-5">Median lead</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.simulations.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="pl-4 font-medium md:pl-5">{s.name}</TableCell>
                    <TableCell className="text-muted-foreground">{s.period}</TableCell>
                    <TableCell className="text-right tabular">{s.hypotheses}</TableCell>
                    <TableCell className="text-right tabular">{s.confirmed}</TableCell>
                    <TableCell className="text-right tabular">{pct(s.hitRate)}</TableCell>
                    <TableCell className="pr-4 text-right tabular md:pr-5">{s.medianLeadHours}h</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        </>
      )}
    </div>
  );
}

function ChartBox({ children }: { children: React.ReactElement }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function Kpi({ label, value, tone, hint }: { label: string; value: string; tone?: "positive" | "negative"; hint?: string }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-4" title={hint}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={
          tone === "positive"
            ? "text-xl font-semibold tabular text-positive"
            : tone === "negative"
              ? "text-xl font-semibold tabular text-negative"
              : "text-xl font-semibold tabular"
        }
      >
        {value}
      </dd>
    </div>
  );
}
