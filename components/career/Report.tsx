import { useId } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert, History as HistoryIcon, Minus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { RUBRIC } from "@/lib/career/interview";
import { partPoints } from "@/lib/career/score";
import { formatRelativeTime } from "@/lib/formatRelativeTime";
import type { Check as CheckResult, KeywordHit, Score } from "@/lib/schemas/career";
import { cn } from "@/lib/cn";

export function ScoreBreakdown({ score }: { score: Score }) {
  return (
    <ul className="divide-y divide-line">
      {score.parts.map((part) => (
        <li key={part.id} className="py-2.5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-small">
            <span className="font-medium text-ink">{part.label}</span>
            <span className="font-mono text-ink tabular">
              {partPoints(part)} <span className="text-ink-3">/ {Math.round(part.weight * 100)}</span>
            </span>
          </div>
          <div className="relative mt-1.5 h-1 rounded-sm bg-sunken" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 rounded-sm bg-brass" style={{ width: `${part.ratio * 100}%` }} />
          </div>
          <p className="mt-1 text-label text-ink-3">{part.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function ScoreCard({ score, label, context }: { score: Score; label: string; context?: string | null }) {
  return (
    <section aria-label={label} className="surface-card grid min-w-0 gap-4 p-4">
      <div className="border-b border-line pb-4">
        <h2 className="text-title font-semibold tracking-[-0.015em] text-ink">{label}</h2>
        {context && <p className="mt-1 text-small wrap-anywhere text-ink-2">{context}</p>}
        <p className="mt-3 font-mono text-page font-medium text-ink tabular">
          {score.total} <span className="text-body text-ink-3">/ 100</span>
        </p>
      </div>
      <ScoreBreakdown score={score} />
    </section>
  );
}

export function CheckList({ title, checks }: { title: string; checks: CheckResult[] }) {
  const passed = checks.filter((check) => check.passed).length;
  const heading = useId();
  return (
    <section aria-labelledby={heading} className="surface-card min-w-0 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-2 border-b border-line pb-3">
        <h2 id={heading} className="text-title font-semibold tracking-[-0.015em] text-ink">{title}</h2>
        <Badge className="font-mono tabular">{passed}/{checks.length} passed</Badge>
      </div>
      <ul className="divide-y divide-line">
        {checks.map((check) => (
          <li key={check.id} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5 py-3 last:pb-0">
            <div className="min-w-0 flex-1 basis-48">
              <p className="text-body font-medium wrap-anywhere text-ink">{check.label}</p>
              <p className="text-small wrap-anywhere text-ink-2">{check.detail}</p>
            </div>
            {check.passed ? (
              <Badge tone="add"><Check aria-hidden="true" /> Pass</Badge>
            ) : (
              <Badge tone="del"><Minus aria-hidden="true" /> Needs work</Badge>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const KIND_LABEL = { must: "Must-haves", nice: "Nice-to-haves", keyword: "Recruiter keywords" } as const;

/** Found terms in verdigris; missing ones on a dashed border, so the state survives greyscale. */
export function KeywordList({ hits, places }: { hits: KeywordHit[]; places?: Record<string, string> }) {
  const groups = (["must", "nice", "keyword"] as const).map((kind) => ({ kind, items: hits.filter((h) => h.kind === kind) }));
  return (
    <section aria-labelledby="keyword-match" className="surface-card grid min-w-0 gap-4 p-4 sm:p-5">
      <h2 id="keyword-match" className="border-b border-line pb-3 text-title font-semibold tracking-[-0.015em] text-ink">Keyword match</h2>
      {hits.length === 0 && <p className="text-small text-ink-2">No target keywords to compare.</p>}
      {groups.filter((g) => g.items.length).map((g) => (
        <div key={g.kind}>
          <h3 className="flex items-baseline justify-between gap-2 text-small font-medium text-ink-2">
            {KIND_LABEL[g.kind]}
            <span className="font-mono text-label text-ink-3 tabular">
              {g.items.filter((h) => h.found).length}/{g.items.length}
            </span>
          </h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {g.items.map((h) => (
              <li
                key={h.term}
                title={h.found && places ? `In ${h.where.map((w) => places[w] ?? w).join(", ")}` : undefined}
                className={cn(
                  "inline-flex max-w-full flex-wrap items-baseline gap-x-1 rounded-md border px-2 py-1 text-small wrap-anywhere",
                  h.found ? "border-add/35 bg-add-soft text-add" : "border-dashed border-del/50 bg-del-soft text-del",
                )}
              >
                <span className="font-medium">{h.found ? "Found:" : "Missing:"}</span>
                {h.term}
                {h.found && places && (
                  <span className="text-ink-2">· {h.where.map((w) => places[w] ?? w).join(", ")}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export interface HistoryItem {
  id: string;
  label: string;
  score: number | null;
  note?: string;
  created_at: string;
}

export function History({ title, items, href }: { title: string; items: HistoryItem[]; href: (id: string) => string }) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className="surface-card min-w-0">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <HistoryIcon className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
        <h2 id={heading} className="flex-1 text-body font-semibold text-ink">{title}</h2>
        <Badge className="font-mono tabular">{items.length}</Badge>
      </div>
      {items.length ? (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={href(item.id)} className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-hover focus-visible:-outline-offset-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-medium wrap-anywhere text-ink">{item.label}</span>
                  <span className="flex flex-wrap gap-x-2 text-small text-ink-3">
                    <time dateTime={item.created_at}>{formatRelativeTime(item.created_at)}</time>
                    {item.note && <span>{item.note}</span>}
                  </span>
                </span>
                {item.score !== null && <Badge className="font-mono tabular">{item.score}/100</Badge>}
                <ArrowRight className="size-3.5 shrink-0 text-ink-3" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="px-4 py-3 text-small text-ink-2">Completed work will appear here.</p>}
    </section>
  );
}

export function AnswerRubric({ sticky }: { sticky?: boolean }) {
  const heading = useId();
  return (
    <aside aria-labelledby={heading} className={cn("surface-card min-w-0 self-start p-4", sticky && "lg:sticky lg:top-20")}>
      <h2 id={heading} className="border-b border-line pb-3 text-title font-semibold tracking-[-0.015em] text-ink">How answers are scored</h2>
      <ul className="divide-y divide-line">
        {RUBRIC.map((criterion) => (
          <li key={criterion.id} className="py-2.5">
            <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-small font-medium text-ink">
              {criterion.label}
              <span className="font-mono text-label font-normal text-ink-2 tabular">{criterion.weight} pts</span>
            </p>
            <p className="mt-1 text-small text-ink-2">{criterion.describe}</p>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function KeyMissing({ what }: { what: string }) {
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-brass/40 bg-brass-soft px-4 py-3 text-body">
      <CircleAlert className="size-4 text-brass" aria-hidden />
      <p className="flex-1 text-ink">Connect a Gemini key to {what}.</p>
      <Link href="/settings" className={buttonVariants({ className: "min-h-11 sm:min-h-9" })}>
        Open settings
      </Link>
    </div>
  );
}

export function PageHeading({ title, intro, children }: { title: string; intro: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div className="max-w-2xl">
        <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        <p className="mt-1.5 text-body text-ink-2">{intro}</p>
      </div>
      {children}
    </header>
  );
}
