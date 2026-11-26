import { Check, CircleAlert, Equal, Minus, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { Check as ReportCheck, CheckStatus, PredictedSkillMatch, ScoreComponent, SkillMatch, SkillStatus } from "@/lib/report/report";
import type { Importance } from "@/lib/schemas/jobFacts";
import { cn } from "@/lib/cn";

/**
 * The pieces of a Match Report, shared by the report page and the live
 * Power Edit panel. Every state carries an icon and a word as well as a
 * color (DESIGN.md, the Line-Form Rule).
 */

const IMPORTANCE: Record<Importance, string> = { high: "High", medium: "Medium", low: "Low" };

export function MatchRateFigure({ rate, target, size = "lg" }: { rate: number; target: number; size?: "lg" | "md" }) {
  const reached = rate >= target;
  return (
    <div>
      <p className="flex items-baseline gap-2">
        <span
          className={cn("font-mono font-medium leading-none text-ink tabular", size === "lg" ? "text-page" : "text-title")}
          aria-label={`Match rate ${rate}%`}
          data-testid="match-rate"
        >
          {rate}
          <span className="text-ink-3">%</span>
        </span>
        <span className="text-small text-ink-3">match</span>
      </p>
      <div className="relative mt-3 h-2.5 rounded-sm border border-line-strong bg-sunken" role="img" aria-label={`${rate}% of a ${target}% target`}>
        <span
          className={cn("absolute inset-y-0 left-0 rounded-[2px] transition-[width] duration-200", reached ? "bg-add" : "bg-brass")}
          style={{ width: `${rate}%` }}
        />
        <span className="absolute -inset-y-1 w-0.5 rounded-full bg-ink-2" style={{ left: `${target}%` }} aria-hidden />
      </div>
      <p className="mt-2 flex flex-wrap justify-between gap-x-2 text-label text-ink-2">
        <span className={reached ? "text-add" : undefined}>{reached ? "Target reached" : `${target - rate} points to target`}</span>
        <span>
          Target <span className="font-mono tabular">{target}%</span>
        </span>
      </p>
    </div>
  );
}

export function Breakdown({ components, baseline }: { components: ScoreComponent[]; baseline?: ScoreComponent[] }) {
  return (
    <table className="w-full table-fixed text-left text-small">
      <thead className="border-b border-line text-label text-ink-3">
        <tr>
          <th scope="col" className="pb-2 font-medium">Category</th>
          <th scope="col" className="w-19 pb-2 text-right font-medium">Points</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {components.map((component) => (
          <tr key={component.id}>
            <th scope="row" className="py-2.5 pr-2 font-medium text-ink">
              {component.label}
              <div className="relative mt-1.5 h-1 rounded-sm bg-sunken" aria-hidden="true">
                {baseline && <span className="absolute inset-y-0 left-0 rounded-sm bg-line-strong"
                  style={{ width: `${(baseline.find((item) => item.id === component.id)?.ratio ?? 0) * 100}%` }} />}
                <span className="absolute inset-y-0 left-0 rounded-sm bg-brass transition-[width] duration-200"
                  style={{ width: `${component.ratio * 100}%` }} />
              </div>
            </th>
            <td className="py-2.5 text-right align-top font-mono text-ink tabular">
              {Number(component.points.toFixed(1))}
              <span className="text-ink-3"> / {Math.round(component.weight * 100)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const SKILL_STATUS: Record<SkillStatus, { label: string; tone: "add" | "brass" | "del"; icon: typeof Check }> = {
  found: { label: "Found", tone: "add", icon: Check },
  synonym: { label: "Synonym", tone: "brass", icon: Equal },
  missing: { label: "Missing", tone: "del", icon: Minus },
};

export function SkillStatusMark({ status, form }: { status: SkillStatus; form?: string | null }) {
  const { label, tone, icon: Icon } = SKILL_STATUS[status];
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-small">
      <Badge tone={tone}><Icon aria-hidden="true" /> {label}</Badge>
      {status === "synonym" && form && <span className="wrap-anywhere text-ink-3">as &ldquo;{form}&rdquo;</span>}
    </span>
  );
}

/** Skills as Jobscan lays them out: how often the posting and the resume mention each, and whether it's there. */
export function SkillTable({ skills, label }: { skills: SkillMatch[]; label: string }) {
  if (skills.length === 0) return <p className="text-small text-ink-3">The posting doesn&rsquo;t list any.</p>;
  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full border-collapse text-left text-small">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b border-line bg-sunken text-label text-ink-3">
            <th scope="col" className="px-1 py-2 font-medium">Skill</th>
            <th scope="col" className="hidden px-1 py-2 font-medium sm:table-cell">Importance</th>
            <th scope="col" className="hidden px-1 py-2 text-right font-medium sm:table-cell">Job</th>
            <th scope="col" className="hidden px-1 py-2 text-right font-medium sm:table-cell">Resume</th>
            <th scope="col" className="py-2 pl-4 pr-1 font-medium">In your resume</th>
          </tr>
        </thead>
        <tbody>
          {skills.map((s) => (
            <tr key={s.term} className="border-b border-line align-top transition-colors duration-150 last:border-b-0 hover:bg-hover">
              <th scope="row" className="px-1 py-2.5 font-medium wrap-anywhere text-ink">
                <span className={cn(s.status === "missing" && "rounded-sm border border-dashed border-del/60 px-1.5 py-px")}>{s.term}</span>
                <p className="mt-1 text-label font-normal text-ink-3 sm:hidden">
                  {IMPORTANCE[s.importance]} · job <span className="font-mono tabular">{s.jdCount}</span> · resume <span className="font-mono tabular">{s.resumeCount}</span>
                </p>
                {s.advice && <p className="mt-1.5 max-w-prose font-normal text-ink-2">{s.advice}</p>}
              </th>
              <td className="hidden px-1 py-2.5 text-ink-2 sm:table-cell">{IMPORTANCE[s.importance]}</td>
              <td className="hidden px-1 py-2.5 text-right font-mono text-ink-2 tabular sm:table-cell">{s.jdCount}</td>
              <td className="hidden px-1 py-2.5 text-right font-mono text-ink-2 tabular sm:table-cell">{s.resumeCount}</td>
              <td className="py-2.5 pl-4 pr-1">
                <SkillStatusMark status={s.status} form={s.matchedForm} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CHECK_STATUS: Record<CheckStatus, { label: string; tone: "add" | "brass" | "del"; icon: typeof Check }> = {
  pass: { label: "Pass", tone: "add", icon: Check },
  warn: { label: "Check", tone: "brass", icon: CircleAlert },
  fail: { label: "Fail", tone: "del", icon: X },
};

export function CheckList({ checks }: { checks: ReportCheck<string>[] }) {
  if (checks.length === 0) return <p className="text-small text-ink-3">Nothing to check here.</p>;
  return (
    <ul className="flex flex-col">
      {checks.map((c) => {
        const { label, tone, icon: Icon } = CHECK_STATUS[c.status];
        return (
          <li key={c.id} className="flex gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
            <div className="min-w-0 flex-1 wrap-anywhere">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-body text-ink">
                <span className="font-medium">{c.label}</span>
                <Badge tone={tone}><Icon aria-hidden="true" /> {label}</Badge>
              </p>
              <p className="mt-0.5 text-small text-ink-2">{c.detail}</p>
              {c.fix && (
                <p className="mt-1.5 rounded-md bg-query-soft px-2.5 py-1.5 text-small text-ink">
                  <span className="font-medium text-query">How to fix. </span>
                  {c.fix}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function PredictedSkills({ skills }: { skills: PredictedSkillMatch[] }) {
  if (skills.length === 0) return <p className="text-small text-ink-3">No unlisted skills predicted for this role.</p>;
  return (
    <ul className="flex flex-col">
      {skills.map((s) => (
        <li key={s.term} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line py-2.5 first:border-t-0 first:pt-0">
          <div className="min-w-0 flex-1 basis-60 wrap-anywhere">
            <p className="text-body font-medium text-ink">{s.term}</p>
            {s.reason && <p className="mt-0.5 text-small text-ink-2">{s.reason}</p>}
            {s.advice && <p className="mt-0.5 text-small text-ink-2">{s.advice}</p>}
          </div>
          <SkillStatusMark status={s.status} form={s.matchedForm} />
        </li>
      ))}
    </ul>
  );
}
