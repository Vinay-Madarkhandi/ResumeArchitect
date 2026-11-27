"use client";

import { useState, type FormEvent } from "react";
import { CircleAlert, ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { GeminiKeyStatusT } from "@/lib/schemas/profile";
import { cn } from "@/lib/cn";

/**
 * Connect, replace, re-test, or remove the user's Gemini key. The key goes
 * to the server once, is tested against Google, encrypted, and never comes
 * back: the browser only ever sees its last four characters.
 */
export function GeminiKeyCard({
  initialStatus,
  initialLast4,
  onConnected,
  embedded = false,
}: {
  initialStatus: GeminiKeyStatusT;
  initialLast4: string | null;
  onConnected?: () => void;
  embedded?: boolean;
}) {
  const toast = useToast();
  const [status, setStatus] = useState(initialStatus);
  const [last4, setLast4] = useState(initialLast4);
  const [editing, setEditing] = useState(initialStatus === "not_configured");
  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "test" | "remove" | null>(null);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return setError("Paste your API key.");
    setBusy("save");
    setError(null);
    const res = await fetch("/api/settings/gemini-key", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey: value.trim() }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(null);
    if (!res?.ok) return setError(data?.error ?? "Couldn't save the key. Check your connection and try again.");
    setStatus("valid");
    setLast4(data.last4);
    setValue("");
    setReveal(false);
    setEditing(false);
    toast("Gemini key connected.", "success");
    onConnected?.();
  }

  async function test() {
    setBusy("test");
    const res = await fetch("/api/settings/gemini-key/test", { method: "POST" }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(null);
    if (data?.valid) {
      setStatus("valid");
      toast("Your key works.", "success");
    } else {
      if (res?.status === 200) setStatus("invalid");
      toast(data?.message ?? "Couldn't check the key right now.", "error");
    }
  }

  async function remove() {
    setBusy("remove");
    const res = await fetch("/api/settings/gemini-key", { method: "DELETE" }).catch(() => null);
    setBusy(null);
    if (!res?.ok) return toast("Couldn't remove the key. Try again.", "error");
    setStatus("not_configured");
    setLast4(null);
    setReveal(false);
    setEditing(true);
    toast("Key removed.", "info");
  }

  const statusBadge = (
    <>
      {status === "valid" && <Badge tone="add">Connected</Badge>}
      {status === "invalid" && <Badge tone="del">Rejected by Google</Badge>}
      {status === "not_configured" && <Badge>Not connected</Badge>}
    </>
  );

  return (
    <section className={cn("surface-card overflow-hidden", !embedded && "max-w-2xl")}>
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <KeyRound className="size-4 text-brass" aria-hidden="true" />
            <span className="text-body font-medium text-ink">Gemini 2.5 Flash</span>
          </div>
          {statusBadge}
        </div>
      ) : (
        <div className="flex items-start gap-3.5 border-b border-line px-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunken text-brass">
            <KeyRound className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lead font-semibold text-ink">Gemini API key</h2>
              {statusBadge}
            </div>
            <p className="mt-1 text-small leading-relaxed text-ink-2">
              Every AI step runs on your key with Gemini 2.5 Flash. It&rsquo;s encrypted at rest and never shown again.
            </p>
          </div>
        </div>
      )}

      <div className="px-5 py-4">
        {!editing && last4 ? (
          <div className="space-y-3.5">
            {status === "invalid" && (
              <div role="status" className="flex items-start gap-2.5 rounded-md border border-danger/35 bg-del-soft/35 px-3.5 py-2.5 text-small text-ink">
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
                <span>Google rejected this key on the last check. Re-test it or replace it with a working key.</span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p
                className="rounded-md border border-line bg-sunken px-3 py-1.5 font-mono text-body text-ink-2 tabular"
                aria-label={`Key ending in ${last4}`}
              >
                ••••&thinsp;••••&thinsp;••••&thinsp;<span className="font-medium text-ink">{last4}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={test} loading={busy === "test"} disabled={busy !== null}>
                  Test
                </Button>
                <Button size="sm" onClick={() => setEditing(true)} disabled={busy !== null}>
                  Replace
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={remove}
                  loading={busy === "remove"}
                  disabled={busy !== null}
                  className="hover:bg-del-soft/50 hover:text-danger"
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="flex flex-col gap-3.5">
            <Field
              label="API key"
              error={error}
              hint={
                <>
                  Create one free at{" "}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-brass hover:underline"
                  >
                    Google AI Studio <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                  . It starts with &ldquo;AIza&rdquo;.
                </>
              }
            >
              {(p) => (
                <div className="relative">
                  <Input
                    {...p}
                    type={reveal ? "text" : "password"}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="AIza…"
                    className="pr-10 font-mono"
                    value={value}
                    onChange={(e) => {
                      setValue(e.target.value);
                      if (error) setError(null);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setReveal((r) => !r)}
                    className="absolute right-1.5 top-1/2 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-ink-3 transition-colors hover:bg-hover hover:text-ink"
                    aria-label={reveal ? "Hide API key" : "Show API key"}
                  >
                    {reveal ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
                  </button>
                </div>
              )}
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" variant="primary" loading={busy === "save"} disabled={busy !== null}>
                {busy === "save" ? "Checking with Google…" : "Connect key"}
              </Button>
              {last4 && (
                <Button
                  variant="ghost"
                  disabled={busy !== null}
                  onClick={() => {
                    setEditing(false);
                    setReveal(false);
                    setError(null);
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-label text-ink-3">
              <ShieldCheck className="size-3.5 text-add" aria-hidden="true" /> Sent once over HTTPS, stored with AES-256-GCM.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
