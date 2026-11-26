"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Briefcase, CalendarDays, Download, GripVertical, LayoutGrid, List, Plus, Search, Upload } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select } from "@/components/ui/Field";
import { cn } from "@/lib/cn";
import type { TrackerJob } from "@/lib/data/jobs";
import { maxCsvBytes } from "@/lib/tracker/csv";
import { stageLabels, stages, type ApplicationStatus } from "@/lib/tracker/stages";
import { JobDetails } from "./JobDetails";
import { statusMeta } from "./StatusSelect";

const dragType = "application/x-resumearchitect-job";
const controlSize = "min-h-11 sm:min-h-9";
type Lane = ApplicationStatus | "archive";

export function JobTracker({ jobs, initialJobId }: { jobs: TrackerJob[]; initialJobId: string | null }) {
  const router = useRouter();
  const initial = jobs.find((job) => job.id === initialJobId);
  const [editing, setEditing] = useState<string | null>(initial?.id ?? null);
  const [view, setView] = useState<"board" | "table">("board");
  const [archived, setArchived] = useState(initial?.archived ?? false);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [sort, setSort] = useState("updated");
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [pending, startTransition] = useTransition();
  const [dropStage, setDropStage] = useState<Lane | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const focusAfterMove = useRef<{ id: string; stage: ApplicationStatus } | null>(null);
  const moveControls = useRef(new Map<string, HTMLSelectElement>());
  const editTrigger = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = focusAfterMove.current;
    if (target && jobs.some((job) => job.id === target.id && job.stage === target.stage)) {
      (moveControls.current.get(target.id) ?? addButton.current)?.focus();
      focusAfterMove.current = null;
    }
  }, [jobs]);

  const archivedCount = jobs.filter((job) => job.archived).length;
  const filtered = stage !== "all" || query.trim() !== "";
  const visible = jobs.filter((job) => job.archived === archived && (stage === "all" || job.stage === stage)
    && [job.title, job.company, job.location, job.description, job.notes].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "company") return a.company.localeCompare(b.company) || a.title.localeCompare(b.title);
      if (sort === "excitement") return (b.excitement ?? 0) - (a.excitement ?? 0);
      if (sort === "followUp") return (a.followUp ?? "~").localeCompare(b.followUp ?? "~");
      return b.updatedAt.localeCompare(a.updatedAt);
    });

  function send(body: BodyInit, type: string, success: (result: { count?: number }) => string, onSuccess?: () => void) {
    return new Promise<boolean>((resolve) => {
      setNotice(undefined);
      startTransition(async () => {
        try {
          const response = await fetch("/api/tracker", { method: "POST", headers: { "Content-Type": type }, body });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(result.error ?? "Couldn't save your changes. Try again.");
          onSuccess?.();
          setNotice({ text: success(result) });
          router.refresh();
          resolve(true);
        } catch (error) {
          setNotice({ text: error instanceof Error ? error.message : "Couldn't save your changes.", error: true });
          resolve(false);
        }
      });
    });
  }

  function move(id: string, next: ApplicationStatus, keyboard = false) {
    const job = jobs.find((item) => item.id === id);
    if (!job || job.stage === next || pending) return;
    void send(JSON.stringify({ action: "move", id, stage: next }), "application/json",
      () => `${job.title} moved to ${stageLabels[next]}.`,
      () => { if (keyboard) focusAfterMove.current = { id, stage: next }; });
  }

  function drop(id: string, lane: Lane) {
    if (lane !== "archive") return move(id, lane);
    const job = jobs.find((item) => item.id === id);
    if (!job || job.archived || pending) return;
    void send(JSON.stringify({ action: "archive", id, archived: true }), "application/json", () => `${job.title} archived.`);
  }

  function open(id: string, button: HTMLElement) {
    editTrigger.current = button;
    setNotice(undefined);
    setEditing(id);
  }

  function jobButton(job: TrackerJob) {
    return <button type="button" onClick={(event) => open(job.id, event.currentTarget)}
      className="inline-flex min-h-11 max-w-full cursor-pointer items-center text-left text-body font-semibold wrap-anywhere text-ink hover:text-brass hover:underline sm:min-h-9">{job.title}</button>;
  }

  function moveControl(job: TrackerJob) {
    return <Select ref={(element) => {
      if (element) moveControls.current.set(job.id, element);
      else moveControls.current.delete(job.id);
    }} aria-label={`Move ${job.title} to stage`}
      className={cn("min-h-11 rounded-full bg-raised text-small font-medium sm:min-h-9", statusMeta(job.stage).pill)} value={job.stage} disabled={pending}
      onChange={(event) => move(job.id, event.target.value as ApplicationStatus, true)}>
      {stages.map((option) => <option key={option} value={option}>{stageLabels[option]}</option>)}
    </Select>;
  }

  const lanes: Lane[] = stages.filter((option) => stage === "all" || stage === option);
  if (!archived && stage === "all") lanes.splice(stages.indexOf("rejected"), 0, "archive");

  return (
    <div className="grid min-w-0 gap-4">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Job tracker</h1>
          <p className="mt-1 text-body text-ink-2">Move applications through each stage and keep follow-ups in view.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button ref={addButton} className={controlSize} variant="primary" onClick={(event) => open("new", event.currentTarget)}><Plus aria-hidden="true" /> Add job</Button>
          <Button className={controlSize} disabled={pending} onClick={() => file.current?.click()}><Upload aria-hidden="true" /> Import CSV</Button>
          <a href="/api/tracker" download className={buttonVariants({ className: controlSize })}><Download aria-hidden="true" /> Export CSV</a>
          <input ref={file} type="file" accept=".csv,text/csv" aria-label="CSV file to import" className="sr-only" tabIndex={-1}
            onChange={(event) => {
              const selected = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!selected) return;
              if (selected.size > maxCsvBytes) return setNotice({ text: "Choose a CSV file under 2 MB.", error: true });
              void send(selected, "text/csv", ({ count }) => `Imported ${count} ${count === 1 ? "job" : "jobs"}.`);
            }} />
        </div>
      </header>
      <div className="surface-card grid min-w-0 gap-3 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Tracker view" className="inline-flex gap-1 rounded-lg border border-line bg-sunken p-1">
            <Button className={controlSize} aria-pressed={view === "board"} variant={view === "board" ? "secondary" : "ghost"} onClick={() => setView("board")}>
              <LayoutGrid aria-hidden="true" /> Board
            </Button>
            <Button className={controlSize} aria-pressed={view === "table"} variant={view === "table" ? "secondary" : "ghost"} onClick={() => setView("table")}>
              <List aria-hidden="true" /> Table
            </Button>
          </div>
          <Button className={controlSize} aria-pressed={archived} variant={archived ? "secondary" : "ghost"} onClick={() => setArchived(!archived)}>
            <Archive aria-hidden="true" /> Archive
          </Button>
        </div>
        <div className="grid min-w-0 gap-2 border-t border-line pt-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <Input className={cn("pl-9", controlSize)} type="search" aria-label="Search jobs" placeholder="Search jobs" value={query}
              onChange={(event) => setQuery(event.target.value)} />
          </div>
          <Select className={controlSize} aria-label="Filter by stage" value={stage} onChange={(event) => setStage(event.target.value)}>
            <option value="all">All stages</option>
            {stages.map((option) => <option key={option} value={option}>{stageLabels[option]}</option>)}
          </Select>
          <Select className={controlSize} aria-label="Sort jobs" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="updated">Recently updated</option>
            <option value="title">Job title</option>
            <option value="company">Company</option>
            <option value="excitement">Excitement</option>
            <option value="followUp">Next follow-up</option>
          </Select>
        </div>
      </div>
      <p role="status" className={notice && !notice.error ? "rounded-lg border border-line bg-panel px-3 py-2 text-small text-ink-2" : "sr-only"}>
        {notice && !notice.error ? notice.text : null}
      </p>
      {!editing && notice?.error && (
        <p role="alert" className="rounded-lg border border-del/40 bg-del-soft px-3 py-2 text-small text-danger">{notice.text}</p>
      )}
      {visible.length === 0 && (
        <p className="flex items-center gap-2 text-small text-ink-2">
          <Briefcase className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
          {filtered ? "No jobs match these filters." : archived ? "No archived jobs." : "Add or import a job to start tracking it."}
        </p>
      )}
      {view === "board" ? (
        <div className={cn(
          "grid min-w-0 gap-3 sm:flex sm:overflow-x-auto sm:p-0.5 lg:grid lg:overflow-visible",
          lanes.length > 1 && "lg:grid-cols-5",
        )}>
          {lanes.map((lane) => {
            const archiveLane = lane === "archive";
            const label = archiveLane ? "Archive" : stageLabels[lane];
            const column = visible.filter((job) => job.stage === lane);
            const count = archiveLane ? archivedCount : column.length;
            return (
              <section key={lane} aria-label={label} className={cn(
                "min-h-44 min-w-0 flex-1 rounded-xl border border-line bg-sunken p-2.5 transition-[background-color,border-color] duration-150 sm:min-w-[10rem] lg:min-w-0",
                dropStage === lane && "border-brass bg-brass-soft",
              )} onDragOver={(event) => {
                if (pending || !event.dataTransfer.types.includes(dragType)) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDropStage(lane);
              }} onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setDropStage((current) => current === lane ? null : current);
                }
              }} onDrop={(event) => {
                event.preventDefault();
                setDropStage(null);
                drop(event.dataTransfer.getData(dragType), lane);
              }}>
                <h2 className="flex items-center gap-2 border-b border-line px-1 pb-2.5 text-body font-semibold text-ink">
                  {archiveLane
                    ? <Archive className="size-3.5 shrink-0 text-ink-3" aria-hidden="true" />
                    : <span className={cn("size-2 shrink-0 rounded-full", statusMeta(lane).dot)} aria-hidden="true" />}
                  <span className="min-w-0 flex-1">{label}</span>
                  <Badge className="font-mono tabular">{count}</Badge>
                </h2>
                {archiveLane ? (
                  <Button className={cn("mt-2 w-full whitespace-normal px-2", controlSize)} variant="ghost" onClick={() => setArchived(true)}>
                    View archived jobs
                  </Button>
                ) : column.length > 0 ? (
                  <ul className="mt-2 space-y-2">
                    {column.map((job) => (
                      <li key={job.id} draggable={!pending} onDragStart={(event) => {
                        event.dataTransfer.setData(dragType, job.id);
                        event.dataTransfer.effectAllowed = "move";
                      }} onDragEnd={() => setDropStage(null)} aria-label={job.title}
                        className="surface-card cursor-grab space-y-2 p-2.5 active:cursor-grabbing">
                        <div className="flex items-start justify-between gap-1">
                          <div className="min-w-0">
                            {jobButton(job)}
                            {(job.company || job.location) && (
                              <p className="text-small wrap-anywhere text-ink-2">{[job.company, job.location].filter(Boolean).join(" · ")}</p>
                            )}
                          </div>
                          <GripVertical className="mt-2.5 size-4 shrink-0 text-ink-3" aria-hidden="true" />
                        </div>
                        {job.followUp && (
                          <p className="flex flex-wrap items-center gap-x-1.5 text-label text-ink-2">
                            <CalendarDays className="size-3.5" aria-hidden="true" />
                            Follow-up <time className="tabular" dateTime={job.followUp}>{job.followUp}</time>
                          </p>
                        )}
                        {moveControl(job)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-lg border border-dashed border-line-strong mt-2 px-2 py-3 text-center text-small text-ink-3">No jobs in this stage</p>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div role="region" aria-label="Jobs table" tabIndex={0} className="surface-card min-w-0 overflow-x-auto">
          <table className="w-full min-w-[42rem] text-left text-small">
            <thead className="border-b border-line bg-sunken text-ink-2">
              <tr>{["Job title", "Company", "Location", "Stage", "Follow-up", "Excitement"].map((label) => (
                <th key={label} scope="col" className="p-3 font-medium">{label}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((job) => (
                <tr key={job.id} className="transition-colors duration-150 hover:bg-hover">
                  <th scope="row" className="max-w-64 p-3">{jobButton(job)}</th>
                  <td className="max-w-48 p-3 wrap-anywhere text-ink-2">{job.company}</td>
                  <td className="max-w-48 p-3 wrap-anywhere text-ink-2">{job.location}</td>
                  <td className="w-40 p-3">{moveControl(job)}</td>
                  <td className="whitespace-nowrap p-3 text-ink-2">{job.followUp ? <time dateTime={job.followUp} className="tabular">{job.followUp}</time> : "—"}</td>
                  <td className="p-3 font-mono tabular">{job.excitement ? `${job.excitement}/5` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={editing !== null} onOpenChange={(value) => { if (!value && !pending) setEditing(null); }}>
        {editing && <JobDetails key={editing} job={jobs.find((job) => job.id === editing)} pending={pending}
          error={notice?.error ? notice.text : undefined}
          restoreFocus={() => (editTrigger.current?.isConnected ? editTrigger.current : addButton.current)?.focus()}
          submit={(body, text) => send(JSON.stringify(body), "application/json", () => text, () => setEditing(null))}
          />}
      </Dialog>
    </div>
  );
}
