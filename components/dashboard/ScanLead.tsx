import Link from "next/link";
import { ArrowRight, Check, History, ScanSearch } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/Button";
import { TARGET_MATCH_RATE } from "@/lib/report/matchReport";
import { cn } from "@/lib/cn";

export interface SetupState {
  keyConnected: boolean;
  hasResume: boolean;
  hasScan: boolean;
}

type Step = { id: string; title: string; body: ReactNode; done: boolean; action: ReactNode };

function steps({ keyConnected, hasResume, hasScan }: SetupState): Step[] {
  return [
    {
      id: "key",
      title: keyConnected ? "Gemini key connected" : "Connect your Gemini key",
      done: keyConnected,
      body: keyConnected
        ? "Job posts are read once with your key, then every rescan is instant."
        : "Gemini reads each job post once to pull out its skills. The key is encrypted on this server and never shown again. A free key from Google AI Studio works.",
      action: keyConnected ? null : (
        <>
          <Link href="/settings" className={buttonVariants({ size: "sm" })}>Connect a key</Link>
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-small text-ink-3 underline decoration-line-strong hover:text-ink">
            Get a key
          </a>
        </>
      ),
    },
    {
      id: "resume",
      title: hasResume ? "Resume added" : "Add a resume",
      done: hasResume,
      body: hasResume ? "Your master resume is what scans start from." : "Import a PDF or Word file, or build one step by step.",
      action: hasResume ? null : (
        <>
          <Link href="/onboarding/resume" className={buttonVariants({ size: "sm" })}>Import a file</Link>
          <Link href="/onboarding/build" className={buttonVariants({ variant: "ghost", size: "sm" })}>Build one</Link>
        </>
      ),
    },
    {
      id: "scan",
      title: hasScan ? "First scan done" : "Run your first scan",
      done: hasScan,
      body: hasScan
        ? "Every scan is saved in your history."
        : `Paste a job post, scan, and read the match report. Aim for ${TARGET_MATCH_RATE}% before you apply.`,
      action: hasScan ? null : <Link href="/scan" className={buttonVariants({ size: "sm" })}>Scan a resume <ArrowRight aria-hidden /></Link>,
    },
  ];
}

/** The first thing on the dashboard: scan a resume against a job, with the setup it still needs. */
export function ScanLead({ setup }: { setup: SetupState }) {
  const list = steps(setup);
  const complete = list.every((s) => s.done);
  const current = list.findIndex((s) => !s.done);
  const doneCount = list.filter((s) => s.done).length;

  return (
    <section aria-labelledby="scan-lead" className="surface-card overflow-hidden">
      <span aria-hidden="true" className="block h-[2px] bg-brass" />
      <div className="flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h1 id="scan-lead" className="text-page font-semibold tracking-[-0.02em] text-ink">
            Scan a resume against a job
          </h1>
          <p className="mt-2 text-body leading-relaxed text-ink-2">
            Get a match rate, the keywords the job wants that your resume is missing, and what an applicant tracking
            system can&rsquo;t read. Fix what it finds, then scan again. There is no monthly scan cap.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link href="/scan" className={buttonVariants({ variant: "primary", size: "lg" })}>
            <ScanSearch aria-hidden="true" /> Start a scan
          </Link>
          <Link href="/scans" className={buttonVariants({ variant: "secondary", size: "lg" })}>
            <History aria-hidden="true" /> History
          </Link>
        </div>
      </div>

      {!complete && (
        <div className="border-t border-line bg-sunken/70 px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-body font-semibold text-ink">Get ready to scan</h2>
            <span className="font-mono text-label text-ink-3 tabular">
              {doneCount} / {list.length} complete
            </span>
          </div>
          <ol className="mt-3.5 grid gap-3.5 md:grid-cols-3">
            {list.map((step, i) => {
              const isCurrent = i === current;
              return (
                <li
                  key={step.id}
                  aria-current={isCurrent ? "step" : undefined}
                  className={cn(
                    "flex min-w-0 gap-3 rounded-lg border p-3.5 transition-colors duration-150",
                    isCurrent
                      ? "border-brass/45 bg-panel shadow-card"
                      : step.done
                        ? "border-line bg-panel/50"
                        : "border-line bg-panel/30",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-medium tabular",
                      step.done
                        ? "border-brass bg-brass text-on-brass"
                        : isCurrent
                          ? "border-brass bg-brass-soft text-brass"
                          : "border-line-strong text-ink-3",
                    )}
                  >
                    {step.done ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-body font-medium", step.done ? "text-ink-3" : "text-ink")}>{step.title}</p>
                    <p className="mt-0.5 text-small leading-relaxed text-ink-2">{step.body}</p>
                    {step.action && <div className="mt-3 flex flex-wrap items-center gap-2.5">{step.action}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
