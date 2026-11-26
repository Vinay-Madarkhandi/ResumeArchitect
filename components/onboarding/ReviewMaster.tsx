"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Info, LayoutTemplate } from "lucide-react";
import type { Editor } from "@tiptap/react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { Paper } from "@/components/paper/Paper";
import { PaperEditor } from "@/components/paper/PaperEditor";
import { FormatBar } from "@/components/paper/FormatBar";
import { TemplateGallery } from "@/components/paper/TemplateGallery";
import { finalizeMasterResume } from "@/app/actions/onboarding";
import { TEMPLATE_LIST, type TemplateId } from "@/lib/resume/templates";
import type { DocumentContent } from "@/lib/schemas/document";
import { cn } from "@/lib/cn";

export function ReviewMaster({
  resumeId,
  initialTitle,
  initialContent,
  initialTemplate = "classic",
  usedAi,
}: {
  resumeId: string;
  initialTitle: string;
  initialContent: DocumentContent;
  initialTemplate?: TemplateId;
  usedAi: boolean;
}) {
  const toast = useToast();
  const router = useRouter();
  const [doc, setDoc] = useState(initialContent);
  const [title, setTitle] = useState(initialTitle);
  const [template, setTemplate] = useState<TemplateId>(initialTemplate);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pending, setPending] = useState(false);

  async function confirm() {
    setPending(true);
    const result = await finalizeMasterResume(resumeId, doc, title, template);
    if (!result.ok) {
      setPending(false);
      return toast(result.error, "error");
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0">
        <div className="sticky top-14 z-10 -mx-1 mb-4 bg-ground/90 px-1 py-2 backdrop-blur-md">
          <FormatBar
            editor={editor}
            template={template}
            onTemplateChange={setTemplate}
            onOpenGallery={() => setGalleryOpen(true)}
          />
        </div>
        <div className="paper-desk overflow-x-auto rounded-xl border border-line p-4 sm:p-6">
          <Paper template={template}>
            <PaperEditor initialContent={initialContent} onChange={setDoc} onReady={setEditor} />
          </Paper>
        </div>
      </div>

      <aside className="surface-card flex flex-col gap-5 p-5 lg:sticky lg:top-20 lg:self-start">
        <div className="border-b border-line pb-4">
          <p className="font-mono text-label font-medium uppercase tracking-widest text-brass">Step 03 · Proof</p>
          <h1 className="mt-1 text-title font-semibold tracking-[-0.015em] text-ink">Check it over</h1>
          <p className="mt-2 text-small leading-relaxed text-ink-2">
            {usedAi
              ? "Gemini rebuilt the structure from your file. Fix anything it misread directly on the page."
              : "We pulled the text and sections from your file. Fix anything that came through wrong directly on the page."}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-small font-semibold text-ink">Design Template</span>
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 text-label font-medium text-brass hover:underline"
            >
              <LayoutTemplate className="size-3.5" aria-hidden="true" /> Full gallery
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            {TEMPLATE_LIST.map((t) => {
              const isSelected = t.id === template;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplate(t.id)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-md border p-2.5 text-left transition-[border-color,background-color] duration-150",
                    isSelected
                      ? "border-brass bg-brass-soft"
                      : "border-line bg-sunken/50 hover:border-line-strong hover:bg-hover",
                  )}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-small font-medium text-ink">{t.label}</span>
                      <span className="rounded-sm border border-line bg-panel px-1.5 py-px font-mono text-[10px] uppercase text-ink-3">
                        {t.body}
                      </span>
                      {t.id === initialTemplate && <Badge tone="add">Detected</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-label text-ink-3">{t.description}</p>
                  </div>
                  {isSelected && <Check className="size-4 shrink-0 text-brass" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
          <DialogContent
            title="Resume Templates"
            description="Every template is ATS-safe: one single column with standard headings. Choosing one changes only the layout, preserving all your words."
            className="max-h-[calc(100dvh-2rem)] max-w-5xl overflow-y-auto"
          >
            <TemplateGallery
              doc={doc}
              value={template}
              onChange={(t) => {
                setTemplate(t);
                setGalleryOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>

        <ul className="flex flex-col gap-2 border-t border-line pt-4 text-small text-ink-2">
          {[
            "Your name is the first, largest line",
            "Sections use headings (Experience, Skills…)",
            "Achievements are bullet points",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-brass" aria-hidden="true" />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        <label className="flex flex-col gap-1.5 text-small font-medium text-ink-2">
          Name this resume
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <Button variant="primary" size="lg" loading={pending} onClick={confirm}>
          Save as my master resume
        </Button>
        <p className="flex gap-2 text-label leading-relaxed text-ink-3">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> Next you&rsquo;ll scan it against a job. You
          can edit your master anytime from Resumes.
        </p>
      </aside>
    </div>
  );
}
