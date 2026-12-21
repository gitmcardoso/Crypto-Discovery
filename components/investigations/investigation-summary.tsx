import { Brain } from "lucide-react";
import { ConfidenceMeter } from "@/components/investigations/confidence-meter";
import { VERDICT_LABELS } from "@/lib/labels";
import type { Investigation } from "@/types";

export function InvestigationSummary({ summary }: { summary: Investigation["summary"] }) {
  return (
    <section
      aria-labelledby="summary-title"
      className="relative overflow-hidden rounded-xl border border-primary/30 bg-card"
    >
      <div className="flex flex-col gap-5 p-5 md:p-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Brain className="size-5" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h2 id="summary-title" className="text-xs font-medium uppercase tracking-wider text-violet">
                Investigation summary · Orchestrator
              </h2>
              <p className="text-lg font-semibold leading-snug text-balance">{summary.headline}</p>
            </div>
          </div>
          <span className="rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-medium text-foreground">
            {VERDICT_LABELS[summary.verdict]}
          </span>
        </header>

        <div className="grid gap-5 md:grid-cols-3">
          <List title="Rationale" items={summary.rationale} />
          <List title="Divergences between agents" items={summary.divergences} />
          <List title="Open questions" items={summary.openQuestions} />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <ConfidenceMeter value={summary.consolidatedConfidence} />
          <p className="text-xs text-muted-foreground">
            Describes evidence, not expected returns. Educational simulation only.
          </p>
        </footer>
      </div>
    </section>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">None.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {items.map((t) => (
            <li key={t} className="text-sm leading-relaxed">
              {t}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
