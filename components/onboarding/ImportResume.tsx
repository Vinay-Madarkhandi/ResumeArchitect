"use client";

import { useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, FileText, FileUp, LoaderCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { cn } from "@/lib/cn";

const ACCEPT =
  ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

/** Upload a file or paste text; the server rebuilds it as a structured resume, then we review it. */
export function ImportResume({ hasKey, next }: { hasKey: boolean; next: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData, label: string) {
    setPending(label);
    setError(null);
    const res = await fetch("/api/resumes/parse", { method: "POST", body: form }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok || !data?.resumeId) {
      setPending(null);
      setError(data?.errorMessage ?? "Couldn't import that. Check your connection and try again.");
      return;
    }
    router.push(`${next}?resumeId=${data.resumeId}`);
  }

  function upload(file: File | undefined) {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    void submit(form, file.name);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    upload(e.dataTransfer.files[0]);
  }

  if (pending) {
    return (
      <div
        className="surface-card flex min-h-64 flex-col items-center justify-center gap-4 px-6 py-10 text-center"
        role="status"
      >
        <span className="flex size-11 items-center justify-center rounded-xl border border-brass/30 bg-brass-soft text-brass">
          <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        </span>
        <div>
          <p className="text-lead font-medium text-ink">Reading {pending === "paste" ? "your resume" : pending}</p>
          <p className="mt-1 text-small text-ink-3">
            {hasKey
              ? "Gemini is rebuilding its structure. This takes 10–30 seconds."
              : "Extracting the text and sections."}
          </p>
        </div>
        <div className="working-rule h-px w-48" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="upload" className="flex flex-col gap-4">
      <TabsList className="self-start">
        <TabsTrigger value="upload">
          <Upload aria-hidden="true" />
          Upload a file
        </TabsTrigger>
        <TabsTrigger value="paste">
          <FileText aria-hidden="true" />
          Paste text
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upload">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "surface-card flex min-h-64 flex-col items-center justify-center gap-4 border-dashed px-6 py-10 text-center transition-[border-color,background-color] duration-150",
            dragging ? "border-brass bg-brass-soft" : "border-line-strong",
          )}
        >
          <span className="flex size-11 items-center justify-center rounded-xl border border-line bg-sunken text-brass">
            <FileUp className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-lead font-medium text-ink">Drop your resume here</p>
            <p className="mt-1 font-mono text-label text-ink-3">PDF · Word (.docx) · Plain text · up to 8 MB</p>
            <p className="mt-2.5 text-small text-ink-2">
              Have the Word file? Use it: your downloads keep its exact design.
            </p>
          </div>
          <Button variant="secondary" onClick={() => input.current?.click()}>
            Choose file
          </Button>
          <input
            ref={input}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => upload(e.target.files?.[0])}
            tabIndex={-1}
          />
        </div>
      </TabsContent>

      <TabsContent value="paste">
        <form
          className="surface-card flex flex-col gap-3 p-5"
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData();
            form.set("text", text);
            void submit(form, "paste");
          }}
        >
          <label htmlFor="paste-resume" className="text-small font-medium text-ink-2">
            Resume text
          </label>
          <Textarea
            id="paste-resume"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the full text of your resume…"
            className="min-h-72 font-mono text-small"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="font-mono text-label text-ink-3 tabular">
              {text.trim().length} / 80 min characters
            </span>
            <Button type="submit" variant="primary" disabled={text.trim().length < 80}>
              Import text
            </Button>
          </div>
        </form>
      </TabsContent>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-danger/40 bg-del-soft px-3 py-2.5 text-small text-ink"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </Tabs>
  );
}
