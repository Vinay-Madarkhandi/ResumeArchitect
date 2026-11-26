"use client";

import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

const STEPS = [
  { path: "/onboarding", label: "Connect Gemini" },
  { path: "/onboarding/resume", label: "Add your resume" },
  { path: "/onboarding/review", label: "Check it over" },
];

export function Steps() {
  const pathname = usePathname();
  const current = Math.max(
    0,
    STEPS.findIndex((s) => s.path === (pathname === "/onboarding/build" ? "/onboarding/resume" : pathname)),
  );
  return (
    <ol className="flex items-center gap-2 text-small sm:gap-3" aria-label="Setup progress">
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.path} className="flex items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
            <span
              className={cn(
                "flex items-center gap-2 rounded-full px-1.5 py-0.5 transition-colors",
                active ? "font-medium text-ink" : done ? "text-ink-2" : "text-ink-3",
              )}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-medium tabular",
                  active && "border-brass bg-brass text-on-brass shadow-xs",
                  done && "border-brass/50 bg-brass-soft text-brass",
                  !active && !done && "border-line-strong bg-sunken text-ink-3",
                )}
              >
                {done ? <Check className="size-3" aria-hidden="true" /> : i + 1}
              </span>
              <span className={cn(!active && "hidden sm:inline")}>{s.label}</span>
            </span>
            {i < STEPS.length - 1 && (
              <span
                className={cn("h-px w-5 sm:w-9", done ? "bg-brass/50" : "bg-line-strong")}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
