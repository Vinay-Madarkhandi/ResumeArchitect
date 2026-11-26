"use client";

import { Check } from "lucide-react";
import { DocumentView, Paper } from "@/components/paper/Paper";
import { TEMPLATE_LIST, type TemplateId } from "@/lib/resume/templates";
import type { DocumentContent } from "@/lib/schemas/document";
import { cn } from "@/lib/cn";

const PAGE_WIDTH = 794;

/**
 * Every template, each previewing the user's own resume at true layout,
 * scaled down. Picking one changes only the typesetting, never the content.
 */
export function TemplateGallery({
  doc,
  value,
  onChange,
}: {
  doc: DocumentContent;
  value: TemplateId;
  onChange: (id: TemplateId) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Template" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.75rem),1fr))] gap-3 sm:grid-cols-[repeat(auto-fit,minmax(11.5rem,1fr))]">
      {TEMPLATE_LIST.map((t) => {
        const selected = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={t.label}
            onClick={() => onChange(t.id)}
            className="flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg border border-line bg-sunken p-1.5 text-left transition-[background-color,border-color] duration-150 hover:border-line-strong hover:bg-hover aria-checked:border-brass aria-checked:bg-brass-soft sm:p-2"
          >
            <span
              className={cn(
                "relative block aspect-[794/1123] w-32 overflow-hidden rounded-sm border transition-colors duration-150 sm:w-44",
                selected ? "border-brass" : "border-line-strong",
              )}
            >
              <span inert aria-hidden className="absolute left-0 top-0 block origin-top-left scale-[calc(128/794)] sm:scale-[calc(176/794)]" style={{ width: PAGE_WIDTH }}>
                <Paper template={t.id} className="min-h-[1123px] !px-(--paper-pad-x) !py-(--paper-pad-y)">
                  <DocumentView doc={doc} />
                </Paper>
              </span>
              {selected && (
                <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-brass text-on-brass">
                  <Check className="size-3" aria-hidden />
                </span>
              )}
            </span>
            <span className="w-full px-1 pb-1">
              <span className="block text-small font-medium text-ink">{t.label}</span>
              <span className="block text-label text-ink-3">{t.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
