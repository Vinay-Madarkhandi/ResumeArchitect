"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Field";
import { IDEAL_WORDS } from "@/lib/career/coverLetter";
import { wordCount } from "@/lib/career/score";
import { initialTarget, TargetPicker, toTargetInput, type ApplicationOption, type TargetKind } from "./TargetPicker";
import { useCareerPost } from "./useCareerPost";

const KINDS: TargetKind[] = ["application", "posting"];

export interface LetterApplication extends ApplicationOption {
  letter: string | null;
}

export function CoverLetterForm({
  applications,
  hasKey,
  preselect,
  history,
}: {
  applications: LetterApplication[];
  hasKey: boolean;
  preselect: string | null;
  history: ReactNode;
}) {
  const router = useRouter();
  const [target, setTarget] = useState(() => initialTarget(KINDS, applications, preselect));
  const selected = target.kind === "application" ? applications.find((a) => a.id === target.resumeId) : undefined;
  const [letter, setLetter] = useState(() => (preselect ? selected?.letter ?? "" : ""));
  const { post, busy, error } = useCareerPost<{ id: string }>();
  const words = wordCount(letter);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const data = await post("/api/career/cover-letter", { letter, target: toTargetInput(target) });
    if (data) router.push(`/cover-letter/${data.id}`);
  }

  return (
    <form onSubmit={submit} className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="surface-card flex min-w-0 flex-col gap-4 p-4 sm:p-6">
        <Field
          label="Cover letter"
          hint={
            <span className="flex flex-wrap justify-between gap-x-2">
              <span>Aim for {IDEAL_WORDS.min}–{IDEAL_WORDS.max} words.</span>
              <span><span className="font-mono tabular">{words}</span> words</span>
            </span>
          }
        >
          {(props) => <Textarea {...props} rows={16} value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Paste or write your letter here…" className="min-h-72" />}
        </Field>
        {selected?.letter && selected.letter !== letter && (
          <Button variant="ghost" className="h-auto min-h-11 self-start whitespace-normal py-1 text-left sm:min-h-9" onClick={() => setLetter(selected.letter ?? "")}>
            <FileText aria-hidden="true" />
            Use the letter saved with this application
          </Button>
        )}
      </div>
      <aside className="grid min-w-0 gap-4">
        <div className="surface-card grid min-w-0 gap-4 p-4">
          <TargetPicker kinds={KINDS} applications={applications} hasKey={hasKey} value={target} onChange={setTarget} />
          {error && (
            <p role="alert" className="flex gap-2 text-small text-danger">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
            </p>
          )}
          <Button type="submit" variant="primary" className="min-h-11" loading={busy} disabled={target.kind === "posting" && !hasKey}>
            {busy ? "Scanning…" : "Scan letter"}
          </Button>
          <p className="text-small text-ink-3">
            Need a draft first?{" "}
            <Link
              href={selected ? `/resumes/${selected.id}?view=letter` : "/new"}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1 text-brass hover:underline sm:min-h-9"
            >
              {selected ? "Write one from this application" : "Tailor a resume, then write one from it"}
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </p>
        </div>
        {history}
      </aside>
    </form>
  );
}
