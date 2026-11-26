"use client";

import { useId } from "react";
import { BookmarkCheck, Briefcase, FileCode, MinusCircle } from "lucide-react";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import type { TargetInput } from "@/lib/schemas/career";
import { cn } from "@/lib/cn";

export type TargetKind = TargetInput["kind"];

export interface TargetDraft {
  kind: TargetKind;
  resumeId: string;
  text: string;
  role: string;
}

export interface ApplicationOption {
  id: string;
  label: string;
}

const LABELS: Record<TargetKind, { label: string; icon: React.ReactNode }> = {
  none: { label: "No target", icon: <MinusCircle className="size-4 shrink-0" aria-hidden="true" /> },
  application: { label: "Saved application", icon: <BookmarkCheck className="size-4 shrink-0" aria-hidden="true" /> },
  posting: { label: "Paste a job post", icon: <FileCode className="size-4 shrink-0" aria-hidden="true" /> },
  role: { label: "Role title", icon: <Briefcase className="size-4 shrink-0" aria-hidden="true" /> },
};

const NEEDS_KEY: TargetKind[] = ["posting", "role"];

export function initialTarget(kinds: TargetKind[], applications: ApplicationOption[], preferred?: string | null): TargetDraft {
  const pick = applications.find((a) => a.id === preferred) ?? applications[0];
  const kind = pick && kinds.includes("application") ? "application" : kinds.includes("none") ? "none" : "posting";
  return { kind, resumeId: pick?.id ?? "", text: "", role: "" };
}

export function toTargetInput(draft: TargetDraft): TargetInput {
  switch (draft.kind) {
    case "none":
      return { kind: "none" };
    case "application":
      return { kind: "application", resumeId: draft.resumeId };
    case "posting":
      return { kind: "posting", text: draft.text };
    case "role":
      return { kind: "role", role: draft.role };
  }
}

/** Which job a tool measures against. Options that need Gemini are disabled without a key. */
export function TargetPicker({
  kinds,
  applications,
  hasKey,
  value,
  onChange,
}: {
  kinds: TargetKind[];
  applications: ApplicationOption[];
  hasKey: boolean;
  value: TargetDraft;
  onChange: (next: TargetDraft) => void;
}) {
  const group = useId();
  const disabled = (kind: TargetKind) =>
    (kind === "application" && applications.length === 0) || (!hasKey && NEEDS_KEY.includes(kind));

  return (
    <fieldset className="flex min-w-0 flex-col gap-4">
      <legend className="mb-3 text-title font-semibold tracking-[-0.015em] text-ink">Target role</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-1 rounded-lg border border-line bg-sunken p-1">
        {kinds.map((kind) => (
          <label key={kind} className="relative min-w-0">
            <input
              type="radio"
              name={group}
              value={kind}
              checked={value.kind === kind}
              disabled={disabled(kind)}
              onChange={() => onChange({ ...value, kind })}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
            />
            <span
              className={cn(
                "flex h-full min-h-11 cursor-pointer items-center gap-2 rounded-md border border-transparent px-2 text-small font-medium text-ink-2 transition-[background-color,border-color,color] duration-150 peer-hover:text-ink sm:min-h-9",
                "peer-checked:border-line-strong peer-checked:bg-raised peer-checked:text-ink peer-checked:[&_svg]:text-brass",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus)] peer-disabled:cursor-default peer-disabled:opacity-40",
              )}
            >
              {LABELS[kind].icon}
              <span>{LABELS[kind].label}</span>
            </span>
          </label>
        ))}
      </div>

      {value.kind === "application" && (
        <Field label="Application" hint="Uses the tailored resume and job requirements for this application.">
          {(props) => (
            <Select {...props} className="min-h-11 sm:min-h-9" value={value.resumeId} onChange={(e) => onChange({ ...value, resumeId: e.target.value })}>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      {value.kind === "posting" && (
        <Field label="Job post" hint="Include the responsibilities and qualifications.">
          {(props) => (
            <Textarea
              {...props}
              rows={8}
              value={value.text}
              placeholder="Paste the full job post here…"
              onChange={(e) => onChange({ ...value, text: e.target.value })}
              className="font-sans text-small leading-relaxed"
            />
          )}
        </Field>
      )}
      {value.kind === "role" && (
        <Field label="Role" hint="Uses typical requirements for this role.">
          {(props) => (
            <Input
              {...props}
              value={value.role}
              className="min-h-11 sm:min-h-9"
              placeholder="e.g. Staff Software Engineer"
              onChange={(e) => onChange({ ...value, role: e.target.value })}
            />
          )}
        </Field>
      )}
    </fieldset>
  );
}
