"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Editor } from "@tiptap/react";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Columns2, FileCheck2, LayoutTemplate, LoaderCircle, Mail, Maximize2, Minimize2, PenLine, RotateCcw } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/Dialog";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useToast } from "@/components/ui/Toast";
import { DocumentView, Paper } from "@/components/paper/Paper";
import { PaperEditor } from "@/components/paper/PaperEditor";
import { FormatBar } from "@/components/paper/FormatBar";
import { AskAi } from "@/components/paper/AskAi";
import { TemplateGallery } from "@/components/paper/TemplateGallery";
import { Redline } from "@/components/workspace/Redline";
import { ChangeList, type ChangeEntry } from "@/components/workspace/ChangeList";
import { ScoreLockup, ScorePanel } from "@/components/workspace/ScorePanel";
import { ShareDialog } from "@/components/workspace/ShareDialog";
import { ExportMenu } from "@/components/workspace/ExportMenu";
import { CoverLetter } from "@/components/workspace/CoverLetter";
import { JobPostPanel } from "@/components/workspace/JobPostPanel";
import { PowerEdit } from "@/components/workspace/PowerEdit";
import { BulletBank } from "@/components/workspace/BulletBank";
import { StatusSelect } from "@/components/tracker/StatusSelect";
import { changeImpact } from "@/lib/resume/impact";
import type { ApplicationStatus } from "@/lib/db/schema";
import { setOriginalLines, setPageBreaks } from "@/lib/editor/extensions";
import { useAutosave, type SaveStatus } from "@/lib/editor/useAutosave";
import { usePageCount } from "@/lib/editor/usePageCount";
import { diffUnits, revertHunk, type Hunk } from "@/lib/resume/diff";
import { hasUnverifiedClaim } from "@/lib/grounding/placeholder";
import { buildRedline, matchChange } from "@/lib/resume/review";
import { addSkill } from "@/lib/resume/addSkill";
import { documentText, fromUnits, toUnits } from "@/lib/resume/units";
import { TEMPLATES, type TemplateId } from "@/lib/resume/templates";
import { buildMatchReport } from "@/lib/report/matchReport";
import { legacyJobFacts } from "@/lib/report/legacyJobFacts";
import { readResume } from "@/lib/report/resume";
import { resumeSearchabilityChecks } from "@/lib/report/searchability";
import { CheckList } from "@/components/scan/reportParts";
import type { ScanTarget } from "@/lib/data/job-descriptions";
import type { ReportTarget } from "@/lib/report/target";
import type { JobFacts } from "@/lib/schemas/jobFacts";
import type { DocumentContent } from "@/lib/schemas/document";
import type { SessionArtifacts } from "@/lib/schemas/tailoring";
import { cn } from "@/lib/cn";

type View = "review" | "edit" | "compare" | "letter";
type Rail = "changes" | "score" | "job" | "history";

export interface WorkspaceProps {
  resume: {
    id: string;
    title: string;
    kind: "master" | "tailored";
    content: DocumentContent;
    template: TemplateId;
    reviewedChangeIds: string[];
    applicationStatus: ApplicationStatus;
    coverLetter: string | null;
    /** Imported from .docx: the Word download writes into the user's own file. */
    keepsWordDesign: boolean;
  };
  session: SessionArtifacts | null;
  /** The original job post text, for the keyword panel. */
  jobText: string | null;
  jobFacts: JobFacts | null;
  asOf: string;
  scanTargets: ScanTarget[];
  initialJobId: string | null;
  initialTarget: ReportTarget | null;
  initialView: View | null;
}

async function patch(id: string, body: Record<string, unknown>) {
  const res = await fetch(`/api/resumes/${id}`, {
    method: "PATCH",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("save failed");
}

function SaveIndicator({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status === "error") {
    return (
      <button onClick={onRetry} className="flex min-h-11 cursor-pointer items-center gap-1.5 text-small text-danger hover:underline lg:min-h-9">
        <CircleAlert className="size-3.5" aria-hidden /> Not saved · Retry
      </button>
    );
  }
  return (
    <span className="flex items-center gap-1.5 text-small text-ink-3" role="status">
      {status === "saving" || status === "dirty" ? (
        <>
          <LoaderCircle className="size-3.5 animate-spin" aria-hidden /> Saving
        </>
      ) : (
        <>
          <Check className="size-3.5" aria-hidden /> Saved
        </>
      )}
    </span>
  );
}

export function Workspace({ resume, session, jobText, jobFacts, asOf, initialView, scanTargets, initialJobId, initialTarget }: WorkspaceProps) {
  const toast = useToast();
  const tailored = !!session;
  const original = session?.sourceSnapshot ?? null;
  const job = session?.jobAnalysis ?? null;

  const [doc, setDoc] = useState(resume.content);
  const [template, setTemplate] = useState<TemplateId>(resume.template);
  const [zoom, setZoom] = useState(100);
  const [reviewed, setReviewed] = useState(() => new Set(resume.reviewedChangeIds));
  const [view, setView] = useState<View>(initialView ?? (tailored ? "review" : "edit"));
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [rail, setRail] = useState<Rail>("changes");
  const [choosingTemplate, setChoosingTemplate] = useState(false);
  const [masterRail, setMasterRail] = useState("checks");
  const [focusCanvas, setFocusCanvas] = useState(false);

  const { status, flush } = useAutosave(doc, (content) => patch(resume.id, { content }));
  const deferredDoc = useDeferredValue(doc);

  const originalUnits = useMemo(() => (original ? toUnits(original) : null), [original]);
  const units = useMemo(() => toUnits(deferredDoc), [deferredDoc]);
  const hunks = useMemo(() => (originalUnits ? diffUnits(originalUnits, units) : []), [originalUnits, units]);
  const scoring = useMemo(() => job ? {
    job: jobFacts ?? legacyJobFacts(job), jobText: jobText ?? "", file: null, asOf: new Date(asOf),
  } : null, [job, jobFacts, jobText, asOf]);
  const scoreNow = useMemo(() => scoring ? buildMatchReport({ ...scoring, resume: deferredDoc }) : null, [scoring, deferredDoc]);
  const scoreBefore = useMemo(() => original && scoring ? buildMatchReport({ ...scoring, resume: original }) : null, [original, scoring]);
  const showImpact = view !== "edit" && rail === "changes";
  const entries: ChangeEntry[] = useMemo(
    () =>
      hunks.map((hunk) => ({
        hunk,
        change: matchChange(hunk, session?.changes ?? []),
        impact: showImpact && scoring && scoreNow ? changeImpact(units, hunk, scoring, scoreNow) : null,
      })),
    [hunks, session, scoring, units, scoreNow, showImpact],
  );
  const redline = useMemo(() => buildRedline(units, hunks), [units, hunks]);
  const ats = useMemo(() => resumeSearchabilityChecks({ resume: readResume(deferredDoc), file: null }), [deferredDoc]);
  const pages = usePageCount(resume.id, deferredDoc, template);

  const unreviewed = entries.filter((e) => !reviewed.has(e.hunk.id)).length;
  const toVerify = entries.filter(({ change, hunk }) =>
    !reviewed.has(hunk.id) && ((change?.flags.length ?? 0) > 0 || hunk.after.some(({ text }) => hasUnverifiedClaim(text))),
  ).length;

  // Stores only ids of changes that still exist, so the list never grows stale.
  const persistReviewed = useCallback(
    (next: Set<string>) => {
      const live = new Set(entries.map((e) => e.hunk.id));
      const trimmed = new Set([...next].filter((id) => live.has(id)));
      setReviewed(trimmed);
      patch(resume.id, { reviewedChangeIds: [...trimmed] }).catch(() => toast("Couldn't save that. Try again.", "error"));
    },
    [entries, resume.id, toast],
  );

  // While the editor is open it owns the document, so outside replacements go
  // through it (one undoable step); otherwise they replace the state directly
  // and the editor mounts with them next time.
  const replaceDoc = useCallback(
    (next: DocumentContent) => {
      if (editor && !editor.isDestroyed) editor.commands.setContent(next, { emitUpdate: true });
      else setDoc(next);
    },
    [editor],
  );

  const keep = useCallback(
    (id: string) => {
      const next = new Set(reviewed);
      next.add(id);
      persistReviewed(next);
      const idx = entries.findIndex((e) => e.hunk.id === id);
      const nextOpen = entries.slice(idx + 1).find((e) => !next.has(e.hunk.id));
      setFocusedId(nextOpen?.hunk.id ?? null);
    },
    [entries, reviewed, persistReviewed],
  );

  // Re-diffs against the live document (not the deferred render) and finds the
  // change by id, so a revert can never land on a line that has since moved.
  const revert = useCallback(
    (hunk: Hunk) => {
      if (!originalUnits) return;
      const live = toUnits(doc);
      const current = diffUnits(originalUnits, live).find((h) => h.id === hunk.id);
      const reverted = current ? revertHunk(live, current) : null;
      if (!reverted) return toast("That line changed since; review it again.", "info");
      replaceDoc(fromUnits(reverted));
      setFocusedId(null);
      toast("Reverted to your original line.", "info");
    },
    [doc, originalUnits, replaceDoc, toast],
  );

  function keepAll() {
    persistReviewed(new Set([...reviewed, ...entries.map((e) => e.hunk.id)]));
    setFocusedId(null);
    toast("All changes kept.", "info");
  }

  function revertAll() {
    if (!original) return;
    replaceDoc(original);
    setFocusedId(null);
    toast("Restored your original resume. Every change can be redone with Ask AI.", "info");
  }

  function onAddSkill(label: string) {
    replaceDoc(addSkill(doc, label));
    toast(`Added ${label} to your skills.`, "success");
  }

  function insertAtCursor(text: string) {
    if (!editor || editor.isDestroyed) return;
    editor.chain().focus().insertContent({ type: "text", text }).run();
  }

  function changeTemplate(next: TemplateId) {
    setTemplate(next);
    setChoosingTemplate(false);
    patch(resume.id, { template: next }).catch(() => toast("Couldn't save the template choice.", "error"));
  }

  // Editor decorations: changed-line marks and page breaks.
  useEffect(() => {
    if (editor && originalUnits) setOriginalLines(editor, originalUnits.map((u) => u.text));
  }, [editor, originalUnits]);
  useEffect(() => {
    if (editor && pages) setPageBreaks(editor, pages.pageBreakAnchors);
  }, [editor, pages]);

  // Keyboard: j/k move between changes in review.
  useEffect(() => {
    if (view !== "review") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable=true]")) return;
      if (e.key !== "j" && e.key !== "k") return;
      const idx = entries.findIndex((x) => x.hunk.id === focusedId);
      const next = e.key === "j" ? entries[idx + 1] ?? entries[0] : entries[idx - 1] ?? entries[entries.length - 1];
      if (next) setFocusedId(next.hunk.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, entries, focusedId]);

  useEffect(() => {
    if (focusedId && view === "review" && window.matchMedia("(min-width: 64rem)").matches) {
      document.getElementById(`hunk-${focusedId}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [focusedId, view]);

  return (
    <div className="flex min-h-dvh flex-col bg-ground text-ink">
      <header className="z-30 border-b border-line bg-panel lg:sticky lg:top-0">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 sm:px-5 lg:h-14 lg:flex-nowrap lg:py-0">
          <Link href="/resumes" className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-2 transition-colors duration-150 hover:bg-hover hover:text-ink lg:size-9" aria-label="Back to resumes">
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-body font-semibold text-ink">{resume.title}</h1>
            <p className="truncate text-label text-ink-3">{tailored ? "Tailored application" : resume.kind === "master" ? "Master resume" : "Resume draft"}</p>
          </div>
          {tailored && (
            <span className="order-2 shrink-0 lg:order-none [&_button]:h-11 lg:[&_button]:h-9">
              <StatusSelect resumeId={resume.id} initial={resume.applicationStatus} compact />
            </span>
          )}
          <div className="order-3 flex w-full flex-wrap items-center gap-1 lg:order-none lg:w-auto lg:shrink-0 [&_button]:h-11 lg:[&_button]:h-9">
            <span className="mr-auto lg:mr-2">
              <SaveIndicator status={status} onRetry={() => void flush().catch(() => {})} />
            </span>
            <Dialog open={choosingTemplate} onOpenChange={setChoosingTemplate}>
              <DialogTrigger asChild>
                <Button size="sm" variant="ghost" aria-label={`Template: ${TEMPLATES[template].label}`}>
                  <LayoutTemplate aria-hidden /> <span className="hidden md:inline">{TEMPLATES[template].label}</span>
                </Button>
              </DialogTrigger>
              <DialogContent
                title="Templates"
                description="Preview your resume in each template. Every layout uses a single column with standard headings."
                className="surface-elevated max-h-[calc(100dvh-2rem)] max-w-5xl overflow-y-auto"
              >
                <TemplateGallery doc={deferredDoc} value={template} onChange={changeTemplate} />
              </DialogContent>
            </Dialog>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFocusCanvas((prev) => !prev)}
              aria-label={focusCanvas ? "Show panels" : "Focus canvas"}
              title={focusCanvas ? "Restore side panels" : "Focus canvas"}
            >
              {focusCanvas ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
              <span className="hidden xl:inline">{focusCanvas ? "Show panels" : "Focus canvas"}</span>
            </Button>
            <ThemeToggle />
            <ShareDialog resumeId={resume.id} doc={doc} template={template} />
            <ExportMenu
              resumeId={resume.id}
              doc={doc}
              template={template}
              flush={flush}
              keepsWordDesign={resume.keepsWordDesign}
              lengthChange={original ? documentText(doc).length / Math.max(1, documentText(original).length) - 1 : 0}
            />
          </div>
        </div>
      </header>

      <div className={cn(
        "mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-[minmax(0,1fr)]",
        !focusCanvas && "lg:grid-cols-[minmax(0,1fr)_22rem]",
      )}>
        <main aria-label="Proof Canvas" className="atelier-dots min-w-0 bg-sunken px-3 pb-12 pt-4 sm:px-6">
          <div className="mx-auto mb-5 flex max-w-[794px] flex-wrap items-center justify-between gap-3">
            {tailored ? (
              <Tabs value={view} onValueChange={(v) => setView(v as View)} className="min-w-0">
                <TabsList aria-label="View" className="max-w-full flex-wrap bg-panel">
                  <TabsTrigger value="review" aria-label="Review" className="h-11 px-2 sm:px-3 lg:h-9">
                    <FileCheck2 aria-hidden className="hidden sm:block" /> Review
                    {unreviewed > 0 && <span aria-hidden className="font-mono text-label text-brass tabular">{unreviewed}</span>}
                  </TabsTrigger>
                  <TabsTrigger value="edit" className="h-11 px-2 sm:px-3 lg:h-9">
                    <PenLine aria-hidden className="hidden sm:block" /> Edit
                  </TabsTrigger>
                  <TabsTrigger value="compare" className="h-11 px-2 sm:px-3 lg:h-9">
                    <Columns2 aria-hidden className="hidden sm:block" /> Compare
                  </TabsTrigger>
                  <TabsTrigger value="letter" className="h-11 px-2 sm:px-3 lg:h-9">
                    <Mail aria-hidden className="hidden sm:block" /> Cover letter
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            ) : (
              <p className="flex items-start gap-2 text-small text-ink-2">
                <PenLine className="mt-0.5 size-4 shrink-0 text-brass" aria-hidden />
                Direct proof editor: Click any block on the sheet to edit or insert sections
              </p>
            )}
            {!focusCanvas && scoreBefore && scoreNow && (
              <a
                href="#score-rail"
                onClick={() => setRail("score")}
                className="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-panel px-2.5 font-mono text-small tabular hover:bg-hover lg:hidden"
                aria-label={`Match score ${scoreBefore.matchRate} to ${scoreNow.matchRate}`}
              >
                <span className="text-ink-2">{scoreBefore.matchRate}</span>
                <ArrowRight className="size-3.5 text-brass" aria-hidden />
                <span className="font-medium text-ink">{scoreNow.matchRate}</span>
              </a>
            )}
          </div>

          {view === "edit" && (
            <div className="relative z-20 mx-auto mb-4 max-w-[794px] md:sticky md:top-2 lg:top-16">
              <FormatBar
                editor={editor}
                zoom={zoom}
                onZoomChange={setZoom}
                template={template}
                onTemplateChange={changeTemplate}
                onOpenGallery={() => setChoosingTemplate(true)}
              />
            </div>
          )}

          {view !== "letter" && (
            <div className="mx-auto mb-4 flex max-w-[794px] flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div role="group" aria-label="Canvas document status" className="inline-flex flex-wrap items-center gap-x-2 rounded-full border border-line bg-panel px-3 py-1 text-label text-ink-2">
                <FileCheck2 className="size-3.5 text-brass" aria-hidden />
                <span className="font-medium text-ink">Proof Canvas</span>
                <span className="font-mono tabular">A4</span>
                {pages && <span className="font-mono tabular">{pages.pageCount} {pages.pageCount === 1 ? "page" : "pages"}</span>}
              </div>
              {view === "review" && entries.length > 0 && (
                <p className="hidden text-small text-ink-2 md:block">
                  <kbd className="rounded-sm border border-line-strong bg-panel px-1 font-mono text-label">j</kbd>{" "}
                  <kbd className="rounded-sm border border-line-strong bg-panel px-1 font-mono text-label">k</kbd> to step through changes
                </p>
              )}
            </div>
          )}

          {view === "review" && (
            <div className="-mx-3 overflow-x-auto px-3 py-3">
              <Paper template={template}>
                <Redline items={redline} focusedId={focusedId} reviewed={reviewed} onFocus={(id) => { setFocusedId(id); setRail("changes"); }} />
              </Paper>
            </div>
          )}

          {view === "edit" && (
            <div className="-mx-3 overflow-x-auto px-3 py-3 [container-type:inline-size]">
              <div className="mx-auto w-[min(100cqw,794px)]" style={{ zoom: zoom / 100 }}>
                <Paper template={template}>
                  <PaperEditor initialContent={doc} onChange={setDoc} onReady={setEditor} />
                  {editor && <AskAi editor={editor} resumeId={resume.id} />}
                </Paper>
              </div>
            </div>
          )}

          {view === "letter" && (
            <CoverLetter resumeId={resume.id} doc={deferredDoc} template={template} initial={resume.coverLetter} />
          )}

          {view === "compare" && original && (
            <div className={cn("mx-auto grid gap-6", focusCanvas ? "xl:grid-cols-2" : "max-w-[794px] xl:grid-cols-2")}>
              <section aria-label="Original resume" className="min-w-0">
                <h2 className="mb-4 text-small font-semibold text-ink">Original</h2>
                <div className="-mx-3 overflow-x-auto px-3 py-3">
                  <Paper template={template} compact>
                    <DocumentView doc={original} />
                  </Paper>
                </div>
              </section>
              <section aria-label="Tailored resume" className="min-w-0">
                <h2 className="mb-4 text-small font-semibold text-ink">Tailored</h2>
                <div className="-mx-3 overflow-x-auto px-3 py-3">
                  <Paper template={template} compact>
                    <DocumentView doc={deferredDoc} originalLines={originalUnits?.map((u) => u.text)} />
                  </Paper>
                </div>
              </section>
            </div>
          )}
        </main>

        {!focusCanvas && (
          <aside id="score-rail" className="min-w-0 border-t border-line bg-panel wrap-anywhere lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:overflow-y-auto lg:border-l lg:border-t-0 [&_button]:min-h-11 lg:[&_button]:min-h-9">
            <PowerEdit active={view === "edit"} doc={doc} resumeId={resume.id} jobs={scanTargets} initialJobId={initialJobId}
              initialTarget={initialTarget} asOf={asOf} onAddSkill={onAddSkill} onInsert={insertAtCursor} flush={flush} />
            {view === "edit" && tailored ? null : tailored && scoreBefore && scoreNow && job ? (
              <div className="flex flex-col">
                <div className="border-b border-line px-4 py-4">
                  <ScoreLockup job={job} before={scoreBefore.matchRate} now={scoreNow.matchRate} />
                </div>
                <Tabs value={rail} onValueChange={(v) => setRail(v as Rail)}>
                  <div className="border-b border-line px-4 py-2">
                    <TabsList aria-label="Inspector" className="flex w-full flex-wrap">
                      <TabsTrigger value="changes" aria-label="Changes" className="flex-auto justify-center whitespace-nowrap px-2">
                        Changes <span aria-hidden className="font-mono text-label tabular">{entries.length}</span>
                      </TabsTrigger>
                      <TabsTrigger value="score" className="flex-auto justify-center whitespace-nowrap px-2">Score</TabsTrigger>
                      <TabsTrigger value="job" className="flex-auto justify-center whitespace-nowrap px-2">Job post</TabsTrigger>
                      <TabsTrigger value="history" className="flex-auto justify-center whitespace-nowrap px-2">History</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="changes" className="flex flex-col gap-4 p-4 outline-offset-[-2px]">
                    {session?.summary && <p className="text-small leading-relaxed text-ink-2">{session.summary}</p>}
                    <div className="flex flex-col gap-2">
                      <p className={cn("text-small", unreviewed ? "text-ink" : "text-ink-3")}>
                        {unreviewed === 0 ? "Everything reviewed" : `${unreviewed} to review`}
                        {toVerify > 0 && <span className="text-query"> · {toVerify} need checking</span>}
                      </p>
                      {entries.length > 0 && (
                        <div className="-ml-2 flex gap-1">
                          {unreviewed > 0 && (
                            <Button size="sm" variant="ghost" onClick={keepAll}>
                              <Check aria-hidden /> Keep all
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" onClick={revertAll} title="Restore the original resume">
                            <RotateCcw aria-hidden /> Revert all
                          </Button>
                        </div>
                      )}
                    </div>
                    <ChangeList
                      entries={entries}
                      job={job}
                      reviewed={reviewed}
                      focusedId={focusedId}
                      onFocus={(id) => {
                        setFocusedId((cur) => (cur === id ? null : id));
                        if (view !== "review") setView("review");
                      }}
                      onKeep={keep}
                      onRevert={revert}
                    />
                  </TabsContent>
                  <TabsContent value="score" className="p-4 outline-offset-[-2px]">
                    <ScorePanel before={scoreBefore} now={scoreNow} onAddSkill={onAddSkill} />
                  </TabsContent>
                  <TabsContent value="job" className="p-4 outline-offset-[-2px]">
                    <JobPostPanel text={jobText} summary={job.summary} report={scoreNow} />
                  </TabsContent>
                  <TabsContent value="history" className="p-4 outline-offset-[-2px]">
                    <BulletBank doc={doc} resumeId={resume.id} onChange={replaceDoc} />
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              <div className="flex flex-col gap-6 p-4">
                <div>
                  <h2 className="text-lead font-semibold text-ink">{resume.kind === "master" ? "Your master resume" : "Resume checks"}</h2>
                  {resume.kind === "master" && <p className="mt-1 text-small text-ink-2">
                    Every application starts from this copy. Tailoring never changes it; edits here apply to future applications.
                  </p>}
                  <Link href={`/new?resume=${resume.id}`} className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-small text-brass hover:underline lg:min-h-9">
                    Tailor it for a job <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
                <Tabs value={masterRail} onValueChange={setMasterRail}>
                  <TabsList aria-label="Inspector">
                    <TabsTrigger value="checks">ATS checks</TabsTrigger>
                    <TabsTrigger value="history">Career history</TabsTrigger>
                  </TabsList>
                  <TabsContent value="checks" className="mt-4">
                    <CheckList checks={ats} />
                  </TabsContent>
                  <TabsContent value="history" className="mt-4">
                    <BulletBank doc={doc} resumeId={resume.id} onChange={replaceDoc} />
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
