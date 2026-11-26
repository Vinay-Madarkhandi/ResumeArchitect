"use client";

import { useState } from "react";
import { Check, FileText, Minus, MousePointer, Plus, ScanSearch, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";

const BREAKDOWN = [
  { label: "Hard skills", got: 38, of: 45 },
  { label: "Job title match", got: 15, of: 15 },
  { label: "Domain terms", got: 9, of: 10 },
  { label: "Searchability", got: 13, of: 15 },
];

const SKILLS = [
  { w: "TypeScript", hit: true },
  { w: "React & Next.js", hit: true },
  { w: "PostgreSQL", hit: true },
  { w: "Docker", hit: true },
  { w: "Kafka", hit: true },
  { w: "Kubernetes", hit: false },
  { w: "gRPC", hit: false },
];

const CHECKS = [
  "Contact details sit in the main body stream",
  "Single linear column with no nested layout tables",
  "Standard section headings (H1 / H2 / H3)",
];

export function MatchReportDemo() {
  const [activeTab, setActiveTab] = useState<"report" | "canvas">("report");

  return (
    <div className="min-w-0" aria-label="Interactive proofroom preview">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Specimen view"
          className="inline-flex rounded-lg border border-line bg-sunken p-1 font-mono text-label shadow-[inset_0_1px_2px_rgba(0,0,0,0.08)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "report"}
            onClick={() => setActiveTab("report")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 transition-[background-color,color,box-shadow] duration-150",
              activeTab === "report"
                ? "bg-raised font-semibold text-brass shadow-[0_1px_3px_rgba(0,0,0,0.18)]"
                : "text-ink-3 hover:text-ink",
            )}
          >
            <ScanSearch className="size-3.5" aria-hidden="true" />
            <span>Match report</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "canvas"}
            onClick={() => setActiveTab("canvas")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 transition-[background-color,color,box-shadow] duration-150",
              activeTab === "canvas"
                ? "bg-raised font-semibold text-brass shadow-[0_1px_3px_rgba(0,0,0,0.18)]"
                : "text-ink-3 hover:text-ink",
            )}
          >
            <FileText className="size-3.5" aria-hidden="true" />
            <span>Proof canvas</span>
          </button>
        </div>
        <span className="hidden font-mono text-[11px] text-ink-3 sm:inline">Specimen · A4 96 DPI</span>
      </div>

      {activeTab === "report" ? (
        <div className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-mono text-label uppercase tracking-wider text-ink-3">
                Target · Staff Infrastructure Engineer
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <span className="inline-block border-b-2 border-brass pb-1 font-mono text-[40px] font-semibold leading-none text-ink tabular">
                  88%
                </span>
                <span className="text-small text-ink-2">
                  Deterministic rubric ·{" "}
                  <span className="font-mono font-medium text-add">+14 pts after tailoring</span>
                </span>
              </div>
            </div>
            <span className="rounded-sm border border-add/30 bg-add-soft px-2 py-0.5 font-mono text-label font-medium text-add">
              75 / 85 core pts
            </span>
          </div>

          <dl className="grid gap-3 border-b border-line px-5 py-4">
            {BREAKDOWN.map((c) => (
              <div key={c.label} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_3rem] items-center gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)_3.25rem]">
                <dt className="truncate text-small text-ink-2">{c.label}</dt>
                <dd className="h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
                  <span className="block h-full rounded-full bg-brass" style={{ width: `${(c.got / c.of) * 100}%` }} />
                </dd>
                <dd className="text-right font-mono text-label text-ink-3 tabular">
                  {c.got}/{c.of}
                </dd>
              </div>
            ))}
          </dl>

          <div className="border-b border-line px-5 py-4">
            <p className="font-mono text-label uppercase tracking-wider text-ink-3">Matched &amp; missing requirements</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Example skill tokens">
              {SKILLS.map((k) => (
                <li
                  key={k.w}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-label",
                    k.hit
                      ? "border-add/35 bg-add-soft font-medium text-add"
                      : "border-dashed border-line-strong bg-sunken/60 text-ink-3",
                  )}
                >
                  {k.hit ? (
                    <Check className="size-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <>
                      <Minus className="size-3 shrink-0" aria-hidden="true" />
                      <span className="sr-only">Missing: </span>
                    </>
                  )}
                  <span>{k.w}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-sunken/40 px-5 py-4">
            <p className="font-mono text-label uppercase tracking-wider text-ink-3">Parser structure checks</p>
            <ul className="mt-2 grid gap-1.5">
              {CHECKS.map((label) => (
                <li key={label} className="flex items-start gap-2 text-small text-ink-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-add" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunken/80 px-4 py-2 text-small">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded border border-line bg-raised px-2 py-0.5 font-mono text-label text-ink">
                Section · H2
              </span>
              <span className="h-4 w-px bg-line" aria-hidden="true" />
              <span className="flex size-6 items-center justify-center rounded border border-line bg-raised font-bold text-label text-ink">
                B
              </span>
              <span className="flex size-6 items-center justify-center rounded border border-line/60 italic text-label text-ink-3">
                I
              </span>
              <span className="h-4 w-px bg-line" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 rounded border border-brass/35 bg-brass-soft px-2 py-0.5 font-mono text-label font-medium text-brass">
                <Plus className="size-3" aria-hidden="true" /> Add Section
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-3">
              <SlidersHorizontal className="size-3 text-brass" aria-hidden="true" />
              <span>Single stream · 16mm</span>
            </div>
          </div>

          <div className="paper-desk flex justify-center p-4 sm:p-6">
            <div className="relative w-full max-w-[460px] rounded-[2px] border border-paper-rule bg-paper p-5 text-paper-ink shadow-paper sm:p-6">
              <div className="mb-4 border-b border-paper-rule pb-3">
                <p className="font-paper-sans text-xl font-bold tracking-tight text-paper-ink">Elena Vance</p>
                <p className="mt-1 break-words font-mono text-[11px] text-paper-muted">
                  San Francisco · elena@vance.io · github.com/evance
                </p>
              </div>

              <div className="relative mb-4 rounded-[3px] border border-dashed border-brass bg-brass-soft p-3">
                <span className="absolute -top-2.5 right-2 inline-flex items-center gap-1 rounded-sm bg-brass px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-on-brass">
                  <MousePointer className="size-2.5" aria-hidden="true" /> Active block
                </span>
                <p className="mb-1 font-paper-sans text-[10px] font-bold uppercase tracking-wider text-paper-ink">
                  Experience
                </p>
                <div className="flex flex-wrap items-baseline justify-between gap-1 text-[12px] font-semibold text-paper-ink">
                  <span>Principal Systems Engineer — Vector</span>
                  <span className="font-mono text-[11px] font-normal text-paper-muted">2021 – Present</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 font-paper-serif text-[11.5px] leading-relaxed text-paper-ink">
                  <li>Scaled Kafka clusters processing 40M+ daily events at 99.99% availability.</li>
                  <li>Led single-stream data partitioning migration, cutting compute footprint by 35%.</li>
                </ul>
              </div>

              <div>
                <p className="mb-1.5 border-b border-paper-rule pb-0.5 font-paper-sans text-[10px] font-bold uppercase tracking-wider text-paper-ink">
                  Technical Skills
                </p>
                <p className="font-paper-serif text-[11.5px] leading-relaxed text-paper-ink">
                  <strong>Systems:</strong> TypeScript, Go, PostgreSQL, Redis, Kafka, Docker.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
