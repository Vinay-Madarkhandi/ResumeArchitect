"use client";

import type { ChangeFlag } from "@/lib/schemas/tailoring";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Plus, Sparkles, Trash2, X } from "lucide-react";
import { assistBuilderField, saveBuilderResume } from "@/app/actions/builder";
import { DocumentView, Paper } from "@/components/paper/Paper";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import {
  blankCertification,
  blankEducation,
  blankExperience,
  blankProject,
  draftPlaceholders,
  draftProblems,
  draftToDocument,
  emptyDraft,
  placeholdersIn,
  type Draft,
} from "@/lib/builder/draft";
import { cn } from "@/lib/cn";
import { isTemplateId, TEMPLATE_LIST } from "@/lib/resume/templates";

const steps = ["Contact", "Target role", "Summary", "Experience", "Education", "Skills", "Projects", "Certifications"] as const;
type Step = (typeof steps)[number];
type AssistField = "summary" | "experience" | "education" | "skills" | "project";

function TextField({
  label,
  value,
  onChange,
  maxLength = 200,
  multiline,
  hint,
  type,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  multiline?: boolean;
  hint?: string;
  type?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {(props) =>
        multiline ? (
          <Textarea {...props} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <Input {...props} value={value} type={type} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
        )
      }
    </Field>
  );
}

function Assist({
  field,
  source,
  onApply,
}: {
  field: AssistField;
  source: string;
  onApply: (lines: string[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState<{ source: string; lines: { text: string; flags: ChangeFlag[] }[] }>();
  const [error, setError] = useState<string>();

  async function ask() {
    setBusy(true);
    setError(undefined);
    setSuggestion(undefined);
    try {
      const result = await assistBuilderField({ field, source });
      if (result.lines) setSuggestion({ source, lines: result.lines });
      else setError(result.error);
    } catch {
      setError("Couldn't get a suggestion. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const lines = suggestion?.source === source ? suggestion.lines : undefined;
  const usable = lines?.filter((line) => !line.flags.length && !placeholdersIn(line.text).length).map((line) => line.text) ?? [];
  return (
    <div className="grid gap-2.5">
      <Button className="justify-self-start" size="sm" disabled={!source.trim()} loading={busy} onClick={() => void ask()}>
        <Sparkles className="text-brass" aria-hidden="true" /> Suggest with Gemini
      </Button>
      {error && (
        <p role="alert" className="flex items-start gap-1.5 text-small text-danger">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
      {lines && (
        <div className="grid gap-2.5 rounded-lg border border-line-strong bg-raised p-3.5 text-small shadow-card">
          <p className="font-medium text-ink">Check the suggestion before using it.</p>
          <ul className="grid gap-2">
            {lines.map((line, index) => (
              <li key={index} className="rounded-md border border-line bg-sunken/70 px-3 py-2 text-ink-2">
                <span>{line.text}</span>
                {line.flags.map((flag) => (
                  <p key={flag.value} className="mt-1 font-medium text-query">
                    {flag.message}
                  </p>
                ))}
              </li>
            ))}
          </ul>
          {lines.length > usable.length && (
            <p className="text-query">Add verified details to your notes before using those lines.</p>
          )}
          <Button
            className="justify-self-start"
            size="sm"
            variant="primary"
            disabled={!usable.length}
            onClick={() => {
              onApply(usable);
              setSuggestion(undefined);
            }}
          >
            Use suggestion
          </Button>
        </div>
      )}
    </div>
  );
}

function Entries<T extends { id: string }>({
  entries,
  limit,
  label,
  add,
  onChange,
  children,
}: {
  entries: T[];
  limit: number;
  label: string;
  add: () => T;
  onChange: (entries: T[]) => void;
  children: (entry: T, update: (patch: Partial<T>) => void) => ReactNode;
}) {
  return (
    <>
      {entries.map((entry, index) => (
        <fieldset key={entry.id} className="grid gap-3 rounded-lg border border-line bg-sunken/60 p-4">
          <legend className="px-2 font-mono text-label font-medium text-ink-2">
            {label} {index + 1}
          </legend>
          {children(entry, (patch) =>
            onChange(entries.map((item) => (item.id === entry.id ? { ...item, ...patch } : item))),
          )}
          <div className="flex justify-end border-t border-line pt-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-ink-3 hover:text-danger"
              onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}
            >
              <Trash2 aria-hidden="true" /> Remove {label.toLowerCase()}
            </Button>
          </div>
        </fieldset>
      ))}
      <Button
        variant="secondary"
        className="justify-self-start"
        disabled={entries.length >= limit}
        onClick={() => onChange([...entries, add()])}
      >
        <Plus aria-hidden="true" /> Add {label.toLowerCase()}
      </Button>
    </>
  );
}

function Bullets({
  field,
  notes,
  bullets,
  limit,
  update,
}: {
  field: "experience" | "project";
  notes: string;
  bullets: string[];
  limit: number;
  update: (patch: { notes?: string; bullets?: string[] }) => void;
}) {
  return (
    <>
      <TextField
        label="Describe what you did"
        value={notes}
        onChange={(value) => update({ notes: value })}
        maxLength={2000}
        multiline
        hint="Add your responsibilities and any results you can verify."
      />
      <Assist
        field={field}
        source={notes}
        onApply={(lines) =>
          update({ bullets: [...bullets.filter((line) => line.trim()), ...lines].slice(0, limit) })
        }
      />
      {bullets.map((bullet, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
          <TextField
            label={`Bullet ${index + 1}`}
            value={bullet}
            maxLength={400}
            onChange={(value) =>
              update({
                bullets: bullets.map((line, i) => (i === index ? value : line)),
              })
            }
          />
          <Button
            size="icon"
            variant="ghost"
            className="mb-0.5 text-ink-3 hover:text-danger"
            aria-label={`Remove bullet ${index + 1}`}
            onClick={() =>
              update({
                bullets: bullets.filter((_, i) => i !== index),
              })
            }
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="secondary"
        className="justify-self-start"
        disabled={bullets.length >= limit}
        onClick={() => update({ bullets: [...bullets, ""] })}
      >
        <Plus aria-hidden="true" /> Add bullet
      </Button>
    </>
  );
}

export function ResumeBuilder({ email }: { email: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => ({ ...emptyDraft(), email }));
  const [step, setStep] = useState<Step>("Contact");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const index = steps.indexOf(step);

  function update(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setErrors([]);
  }

  async function save() {
    const problems = draftProblems(draft);
    if (problems.length) return setErrors(problems);
    setBusy(true);
    try {
      const result = await saveBuilderResume(draft);
      if (result.id) {
        router.push(`/resumes/${result.id}`);
        return;
      }
      setErrors([result.error ?? "Couldn't save your resume. Try again."]);
    } catch {
      setErrors(["Couldn't save your resume. Try again."]);
    }
    setBusy(false);
  }

  function renderStep() {
    switch (step) {
      case "Contact":
        return (
          <>
            <TextField label="Full name" value={draft.name} maxLength={120} onChange={(name) => update({ name })} />
            <TextField label="Email" value={draft.email} type="email" onChange={(email) => update({ email })} />
            <TextField label="Phone" value={draft.phone} type="tel" maxLength={60} onChange={(phone) => update({ phone })} />
            <TextField label="Location" value={draft.location} onChange={(location) => update({ location })} />
            {draft.links.map((link, i) => (
              <TextField
                key={i}
                label={`Link ${i + 1}`}
                value={link}
                maxLength={300}
                onChange={(value) => update({ links: draft.links.map((l, j) => (i === j ? value : l)) })}
              />
            ))}
            <Button
              variant="secondary"
              className="justify-self-start"
              disabled={draft.links.length >= 5}
              onClick={() => update({ links: [...draft.links, ""] })}
            >
              <Plus aria-hidden="true" /> Add link
            </Button>
          </>
        );
      case "Target role":
        return (
          <TextField
            label="Target job title"
            value={draft.targetRole}
            onChange={(targetRole) => update({ targetRole })}
            hint="This helps identify the resume in your library."
          />
        );
      case "Summary":
        return (
          <>
            <TextField
              label="Professional summary"
              value={draft.summary}
              onChange={(summary) => update({ summary })}
              maxLength={1500}
              multiline
              hint="Start with a few facts about your background and strengths."
            />
            <Assist field="summary" source={draft.summary} onApply={([summary]) => update({ summary })} />
          </>
        );
      case "Experience":
        return (
          <Entries
            entries={draft.experience}
            limit={20}
            label="Role"
            add={blankExperience}
            onChange={(experience) => update({ experience })}
          >
            {(entry, change) => (
              <>
                <TextField label="Job title" value={entry.title} onChange={(title) => change({ title })} />
                <TextField label="Company" value={entry.company} onChange={(company) => change({ company })} />
                <TextField label="Location" value={entry.location} onChange={(location) => change({ location })} />
                <div className="grid grid-cols-2 gap-2.5">
                  <TextField label="Start date" value={entry.start} maxLength={40} onChange={(start) => change({ start })} />
                  <TextField label="End date" value={entry.end} maxLength={40} onChange={(end) => change({ end })} />
                </div>
                <Bullets field="experience" {...entry} limit={30} update={change} />
              </>
            )}
          </Entries>
        );
      case "Education":
        return (
          <Entries
            entries={draft.education}
            limit={10}
            label="Education entry"
            add={blankEducation}
            onChange={(education) => update({ education })}
          >
            {(entry, change) => (
              <>
                <TextField label="Degree" value={entry.degree} onChange={(degree) => change({ degree })} />
                <TextField label="School" value={entry.school} onChange={(school) => change({ school })} />
                <TextField label="Location" value={entry.location} onChange={(location) => change({ location })} />
                <div className="grid grid-cols-2 gap-2.5">
                  <TextField label="Start date" value={entry.start} maxLength={40} onChange={(start) => change({ start })} />
                  <TextField label="End date" value={entry.end} maxLength={40} onChange={(end) => change({ end })} />
                </div>
                <TextField
                  label="Education details"
                  value={entry.details}
                  maxLength={600}
                  multiline
                  onChange={(details) => change({ details })}
                />
                <Assist field="education" source={entry.details} onApply={([details]) => change({ details })} />
              </>
            )}
          </Entries>
        );
      case "Skills":
        return (
          <>
            <TextField
              label="Skills list"
              value={draft.skills}
              maxLength={1500}
              multiline
              onChange={(skills) => update({ skills })}
              hint="Separate skills with commas or line breaks."
            />
            <Assist field="skills" source={draft.skills} onApply={([skills]) => update({ skills })} />
          </>
        );
      case "Projects":
        return (
          <Entries
            entries={draft.projects}
            limit={15}
            label="Project"
            add={blankProject}
            onChange={(projects) => update({ projects })}
          >
            {(entry, change) => (
              <>
                <TextField label="Project name" value={entry.name} onChange={(name) => change({ name })} />
                <TextField label="Project link" value={entry.link} maxLength={300} onChange={(link) => change({ link })} />
                <Bullets field="project" {...entry} limit={20} update={change} />
              </>
            )}
          </Entries>
        );
      case "Certifications":
        return (
          <Entries
            entries={draft.certifications}
            limit={20}
            label="Certification"
            add={blankCertification}
            onChange={(certifications) => update({ certifications })}
          >
            {(entry, change) => (
              <>
                <TextField label="Certification name" value={entry.name} onChange={(name) => change({ name })} />
                <TextField label="Issuer" value={entry.issuer} onChange={(issuer) => change({ issuer })} />
                <TextField label="Year" value={entry.year} maxLength={20} onChange={(year) => change({ year })} />
              </>
            )}
          </Entries>
        );
    }
  }

  const placeholders = draftPlaceholders(draft);
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-label font-medium uppercase tracking-widest text-brass">Master builder</p>
          <h1 className="mt-1 text-page font-semibold tracking-[-0.02em] text-ink">Build your resume</h1>
        </div>
        <span className="font-mono text-label text-ink-3 tabular">
          Step {String(index + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
        </span>
      </div>

      <nav
        aria-label="Resume steps"
        className="surface-card my-5 flex flex-wrap gap-1 p-1.5"
      >
        {steps.map((item, i) => {
          const isCurrent = step === item;
          const isPast = i < index;
          return (
            <button
              key={item}
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              disabled={busy}
              onClick={() => setStep(item)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-small font-medium transition-[background-color,color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-45",
                isCurrent
                  ? "bg-brass text-on-brass shadow-xs"
                  : isPast
                    ? "text-ink-2 hover:bg-hover hover:text-ink"
                    : "text-ink-3 hover:bg-hover hover:text-ink",
              )}
            >
              {isPast && <Check className="size-3.5 text-brass" aria-hidden="true" />}
              <span>{item}</span>
            </button>
          );
        })}
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(20rem,2fr)_minmax(0,3fr)]">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-title font-semibold tracking-[-0.015em] text-ink">{step}</h2>
            <span className="font-mono text-label text-ink-3 tabular">
              {index + 1} of {steps.length}
            </span>
          </div>
          <div className="p-5">
            <fieldset disabled={busy} className="grid min-w-0 gap-3.5">
              {renderStep()}
            </fieldset>
            {placeholders.length > 0 && (
              <p role="status" className="mt-4 rounded-md border border-brass/30 bg-brass-soft px-3 py-2 text-small text-ink">
                Fill or remove {placeholders.map(({ where, placeholder }) => `${placeholder} in ${where}`).join(", ")}.
              </p>
            )}
            {errors.length > 0 && (
              <ul role="alert" className="mt-4 grid gap-1 rounded-md border border-danger/40 bg-del-soft px-3 py-2 text-small text-ink">
                {errors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <Button variant="ghost" disabled={index === 0 || busy} onClick={() => setStep(steps[index - 1])}>
                <ArrowLeft aria-hidden="true" /> Back
              </Button>
              {index < steps.length - 1 ? (
                <Button variant="primary" onClick={() => setStep(steps[index + 1])}>
                  Next <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Button variant="primary" loading={busy} onClick={() => void save()}>
                  Save master resume
                </Button>
              )}
            </div>
          </div>
        </section>

        <section aria-label="Live preview" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-title font-semibold tracking-[-0.015em] text-ink">Live preview</h2>
            <Select
              aria-label="Template"
              className="w-40"
              disabled={busy}
              value={draft.template}
              onChange={(e) => {
                if (isTemplateId(e.target.value)) update({ template: e.target.value });
              }}
            >
              {TEMPLATE_LIST.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="paper-desk overflow-x-auto rounded-xl border border-line p-4 sm:p-6">
            <Paper template={draft.template} className="min-h-96">
              <DocumentView doc={draftToDocument(draft)} />
            </Paper>
          </div>
        </section>
      </div>
    </>
  );
}
