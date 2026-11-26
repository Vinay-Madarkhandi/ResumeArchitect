"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  CircleAlert,
  FileCheck,
  FileCode,
  FileText,
  Globe,
  Link2,
  Cpu,
  Upload,
  X,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { AtsNote } from "@/components/scan/AtsNote";
import type { DetectedAts } from "@/lib/ats";
import { MAX_JOB_DESCRIPTION_LENGTH, MIN_JOB_DESCRIPTION_LENGTH } from "@/lib/schemas/tailoring";
import { cn } from "@/lib/cn";

export interface ResumeOption {
  id: string;
  label: string;
}
export interface JobOption {
  id: string;
  label: string;
  hasFacts: boolean;
}

type ResumeSource = "saved" | "upload" | "paste";
type JobSource = "paste" | "saved" | "link";

const KEY_CODES = new Set(["missing_api_key", "invalid_api_key"]);

function Segmented<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: string;
  options: Array<{ value: T; label: string; icon?: React.ReactNode; disabled?: boolean }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-sunken p-1">
        {options.map((o) => (
          <label key={o.value} className="relative flex-auto">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
            />
            <span
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-2 text-small font-medium text-ink-2 transition-[background-color,border-color,color] duration-150 peer-hover:text-ink sm:min-h-9",
                "peer-checked:border-line-strong peer-checked:bg-raised peer-checked:text-ink",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus)] peer-disabled:cursor-default peer-disabled:opacity-40",
              )}
            >
              {o.icon}
              <span>{o.label}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Panel({
  title,
  icon,
  id,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="surface-card flex min-w-0 flex-col gap-5 p-4 sm:p-6"
    >
      <h2 id={id} className="flex items-center gap-2.5 border-b border-line pb-3 text-title font-semibold tracking-[-0.015em] text-ink">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ScanForm({
  resumes,
  jobs,
  hasKey,
  initialJobId,
  initialResumeId,
}: {
  resumes: ResumeOption[];
  jobs: JobOption[];
  hasKey: boolean;
  initialJobId: string | null;
  initialResumeId: string | null;
}) {
  const router = useRouter();
  const fileId = useId();
  const [resumeSource, setResumeSource] = useState<ResumeSource>(resumes.length ? "saved" : "upload");
  const [resumeId, setResumeId] = useState(resumes.find((r) => r.id === initialResumeId)?.id ?? resumes[0]?.id ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [resumeText, setResumeText] = useState("");

  const initialJob = jobs.find((j) => j.id === initialJobId);
  const [jobSource, setJobSource] = useState<JobSource>(initialJob ? "saved" : "paste");
  const [jobId, setJobId] = useState(initialJob?.id ?? jobs[0]?.id ?? "");
  const [jobText, setJobText] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState<{
    title: string | null;
    company: string | null;
    ats: DetectedAts | null;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message: string; key: boolean } | null>(null);

  const selectedJob = jobs.find((j) => j.id === jobId);
  const needsRead = jobSource !== "saved" || !selectedJob?.hasFacts;

  async function importFromLink() {
    if (!jobUrl.trim() || importing) return;
    setImporting(true);
    setImportError(null);
    const res = await fetch("/api/job-import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: jobUrl }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setImporting(false);
    if (!res?.ok || !data?.text) {
      return setImportError(data?.error ?? "Couldn't import that page. Paste the job post instead.");
    }
    setJobText(data.text);
    setImported({ title: data.title ?? null, company: data.company ?? null, ats: data.ats ?? null });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const form = new FormData();
    form.set("resumeSource", resumeSource);
    if (resumeSource === "saved") form.set("resumeId", resumeId);
    if (resumeSource === "upload" && file) form.set("file", file);
    if (resumeSource === "paste") form.set("resumeText", resumeText);
    form.set("jobSource", jobSource === "saved" ? "saved" : "paste");
    if (jobSource === "saved") form.set("jobId", jobId);
    else {
      form.set("jobText", jobText);
      if (jobSource === "link") {
        form.set("jobUrl", jobUrl.trim());
        if (imported?.title) form.set("jobTitle", imported.title);
        if (imported?.company) form.set("company", imported.company);
      }
    }

    setPending(true);
    setError(null);
    const res = await fetch("/api/scans", { method: "POST", body: form }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok && data?.id) return router.push(`/scan/${data.id}`);
    setPending(false);
    setError({
      message: data?.error ?? "Couldn't complete scan. Check your connection or API key and try again.",
      key: KEY_CODES.has(data?.code),
    });
  }

  const resumeReady =
    resumeSource === "saved" ? !!resumeId : resumeSource === "upload" ? !!file : resumeText.trim().length >= 80;
  const jobReady = jobSource === "saved" ? !!jobId : jobText.trim().length >= MIN_JOB_DESCRIPTION_LENGTH
    && (jobSource === "paste" || !!imported);

  const jobLength = jobText.trim().length;
  const jobValid = jobLength >= MIN_JOB_DESCRIPTION_LENGTH;

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Panel
          id="scan-resume"
          title="Resume source"
          icon={<FileText className="size-4 text-ink-3" aria-hidden="true" />}
        >
          <Segmented
            name="resume-source"
            legend="Resume source"
            value={resumeSource}
            onChange={setResumeSource}
            options={[
              {
                value: "saved",
                label: "Saved resume",
                icon: <BookmarkCheck className="size-3.5 shrink-0" aria-hidden="true" />,
                disabled: resumes.length === 0,
              },
              { value: "upload", label: "Upload file", icon: <Upload className="size-3.5 shrink-0" aria-hidden="true" /> },
              { value: "paste", label: "Paste text", icon: <FileCode className="size-3.5 shrink-0" aria-hidden="true" /> },
            ]}
          />

          {resumeSource === "saved" && (
            <Field label="Saved resume" hint="Choose your master resume or a tailored version.">
              {(p) => (
                <Select {...p} className="min-h-11 sm:min-h-9" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}

          {resumeSource === "upload" && (
            <div className="grid gap-2">
              <label htmlFor={fileId} className="w-fit cursor-pointer text-small font-medium text-ink-2">Resume file</label>
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  const dropped = event.dataTransfer.files[0];
                  if (dropped) setFile(dropped);
                }}
                className={cn(
                  "relative grid min-h-36 place-content-center gap-2 rounded-lg border border-dashed p-4 text-center transition-[background-color,border-color] duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                  isDragging ? "border-brass bg-brass-soft" : "border-line-strong bg-sunken hover:border-ink-3 hover:bg-hover",
                )}
              >
                <input
                  id={fileId}
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  aria-describedby={`${fileId}-hint`}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  onChange={(event) => {
                    const selected = event.currentTarget.files?.[0];
                    if (selected) setFile(selected);
                    event.currentTarget.value = "";
                  }}
                />
                <Upload className="mx-auto size-5 text-brass" aria-hidden="true" />
                <p className="text-small text-ink">
                  Drop a resume here or <span className="font-medium text-brass underline">browse files</span>
                </p>
                <p id={`${fileId}-hint`} className="text-label text-ink-3">PDF, DOCX, or TXT · up to 8 MB</p>
              </div>
              {file && (
                <div className="flex min-w-0 items-center gap-3 rounded-lg border border-line bg-raised px-3 py-2">
                  <FileCheck className="size-5 shrink-0 text-add" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="break-all text-small font-medium text-ink">{file.name}</p>
                    <p className="text-label text-ink-3">
                      <span className="font-mono tabular">{(file.size / 1024).toFixed(1)} KB</span> · Ready to scan
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="size-11 sm:size-9" aria-label="Remove selected file" onClick={() => setFile(null)}>
                    <X aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {resumeSource === "paste" && (
            <Field label="Resume text" hint="Paste the unformatted text from your current resume.">
              {(p) => (
                <Textarea
                  {...p}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  maxLength={40_000}
                  placeholder="Paste your resume here…"
                  className="min-h-[16rem] font-sans text-small"
                />
              )}
            </Field>
          )}
        </Panel>

        <Panel
          id="scan-job"
          title="Job source"
          icon={<Briefcase className="size-4 text-ink-3" aria-hidden="true" />}
        >
          <Segmented
            name="job-source"
            legend="Job source"
            value={jobSource}
            onChange={setJobSource}
            options={[
              { value: "paste", label: "Paste posting", icon: <FileCode className="size-3.5 shrink-0" aria-hidden="true" /> },
              {
                value: "saved",
                label: "Saved job",
                icon: <BookmarkCheck className="size-3.5 shrink-0" aria-hidden="true" />,
                disabled: jobs.length === 0,
              },
              { value: "link", label: "From a link", icon: <Globe className="size-3.5 shrink-0" aria-hidden="true" /> },
            ]}
          />

          {jobSource === "saved" && (
            <Field
              label="Job"
              hint={
                selectedJob?.hasFacts
                  ? "Already analyzed. Scanning is instant without additional AI calls."
                  : "Analyzed once with your Gemini key, then cached for fast scans."
              }
            >
              {(p) => (
                <Select {...p} className="min-h-11 sm:min-h-9" value={jobId} onChange={(e) => setJobId(e.target.value)}>
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}

          {jobSource === "link" && (
            <Field label="Posting link" error={importError}>
              {(props) => (
                <div className="flex items-stretch gap-2">
                  <Input
                    {...props}
                    type="url"
                    inputMode="url"
                    value={jobUrl}
                    placeholder="https://example.com/jobs/role"
                    disabled={importing}
                    className="h-11 min-w-0 sm:h-9.5"
                    onChange={(event) => {
                      setJobUrl(event.target.value);
                      setImported(null);
                      setImportError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void importFromLink();
                      }
                    }}
                  />
                  <Button className="h-auto" onClick={() => void importFromLink()} loading={importing} disabled={!jobUrl.trim()}>
                    <Link2 aria-hidden="true" /> Import
                  </Button>
                </div>
              )}
            </Field>
          )}

          {jobSource === "link" && imported?.ats && <AtsNote ats={imported.ats} />}
          {jobSource === "link" && imported && !imported.ats && (
            <p className="text-small text-ink-3">We couldn’t detect which applicant tracking system this site uses.</p>
          )}

          {(jobSource === "paste" || (jobSource === "link" && imported)) && (
            <Field
              label="Job post"
              hint={
                <span className="flex flex-wrap justify-between gap-x-3">
                  <span className={cn("inline-flex items-center gap-1", jobValid && "text-add")}>
                    {jobValid && <CheckCircle2 className="size-3.5" aria-hidden="true" />}
                    {jobValid ? "Ready to scan" : `Minimum ${MIN_JOB_DESCRIPTION_LENGTH} characters`}
                  </span>
                  <span className="font-mono tabular">{jobLength.toLocaleString()} / {MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()}</span>
                </span>
              }
            >
              {(props) => (
                <Textarea
                  {...props}
                  value={jobText}
                  onChange={(event) => setJobText(event.target.value)}
                  maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                  placeholder="Paste the full job post, including responsibilities and qualifications…"
                  className="min-h-64"
                />
              )}
            </Field>
          )}
        </Panel>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-danger/40 bg-del-soft p-4 text-body text-ink"
        >
          <CircleAlert className="size-5 shrink-0 text-danger" aria-hidden />
          <p className="flex-1">{error.message}</p>
          {error.key && (
            <Link href="/settings" className={buttonVariants({ size: "sm" })}>
              Open settings
            </Link>
          )}
        </div>
      )}

      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex min-w-0 flex-1 basis-64 items-start gap-2 text-small text-ink-2">
          <Cpu className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden="true" />
          <span>
            {needsRead && !hasKey
              ? "Reading a new job needs your Gemini key in Settings. Existing jobs scan instantly."
              : needsRead
              ? "Gemini reads the job requirements once. Your resume match is scored locally."
              : "This job was already analyzed. Your resume match is scored locally."}
          </span>
        </div>
        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={pending}
          disabled={!resumeReady || !jobReady || (jobSource === "link" && importing)}
          className="w-full px-6 sm:w-auto"
        >
          Scan
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
    </form>
  );
}
