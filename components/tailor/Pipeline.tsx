"use client";

import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import type { PipelineStage } from "@/lib/schemas/tailoring";
import { cn } from "@/lib/cn";

export const STAGE_COPY: Record<PipelineStage, { title: string; doing: string }> = {
  copy: { title: "Read the job", doing: "Pulling out what the hiring manager will screen for" },
  markup: { title: "Measure your resume", doing: "Checking which requirements your resume already shows" },
  set: { title: "Rewrite lines", doing: "Rewording your real experience toward this role" },
  proof: { title: "Proof every change", doing: "Flagging any number, name, or skill your original doesn't back up" },
  lockup: { title: "Score and save", doing: "Measuring the result against the same requirements" },
};

export const STAGES: PipelineStage[] = ["copy", "markup", "set", "proof", "lockup"];

export interface StageState {
  status: "waiting" | "running" | "done" | "failed";
  note?: string;
}

/** The composing stick: five slugs set in order, each holding its result once done. */
export function Pipeline({ stages }: { stages: Record<PipelineStage, StageState> }) {
  return (
    <ol className="flex flex-col" aria-label="Tailoring progress">
      {STAGES.map((stage, i) => {
        const s = stages[stage];
        const isRunning = s.status === "running";
        const isDone = s.status === "done";
        const isFailed = s.status === "failed";
        return (
          <li
            key={stage}
            className="relative flex gap-4 pb-6 last:pb-0"
            aria-current={isRunning ? "step" : undefined}
          >
            {i < STAGES.length - 1 && (
              <span
                className={cn(
                  "absolute left-[13px] top-8 h-[calc(100%-2rem)] w-px transition-colors duration-200",
                  isDone ? "bg-brass" : "bg-line-strong",
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                isDone && "border-brass bg-brass text-on-brass",
                isRunning && "border-brass bg-brass-soft text-brass",
                s.status === "waiting" && "border-line-strong bg-sunken text-ink-3",
                isFailed && "border-danger bg-del-soft text-danger",
              )}
            >
              {isDone ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : isRunning ? (
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
              ) : isFailed ? (
                <CircleAlert className="size-3.5" aria-hidden="true" />
              ) : (
                <span className="font-mono text-[11px] font-medium tabular">{i + 1}</span>
              )}
            </span>
            <div
              className={cn(
                "min-w-0 flex-1 rounded-lg px-3 py-1 -mt-0.5 transition-colors duration-200",
                isRunning && "border border-brass/30 bg-brass-soft/25 py-2.5",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className={cn("text-body font-medium", s.status === "waiting" ? "text-ink-3" : "text-ink")}>
                  {STAGE_COPY[stage].title}
                </p>
                <span className="font-mono text-label text-ink-3 tabular">
                  0{i + 1}
                </span>
              </div>
              {isRunning && (
                <>
                  <p className="mt-0.5 text-small text-ink-2">{STAGE_COPY[stage].doing}…</p>
                  <div className="working-rule mt-2.5 h-[2px] w-full max-w-64 rounded-full" aria-hidden="true" />
                </>
              )}
              {isDone && s.note && <p className="slug-in mt-0.5 text-small text-ink-2 tabular">{s.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
