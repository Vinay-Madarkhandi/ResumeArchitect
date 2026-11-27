"use client";

import { useActionState, useState } from "react";
import { Check, Copy, Key, Plug } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { issueClipperToken, revokeClipperToken, type TokenActionState } from "@/app/actions/personal-tokens";
import { cn } from "@/lib/cn";

type TokenSummary = { id: string; name: string; createdAt: string; lastUsedAt: string | null };

export function PersonalTokens({ tokens, embedded = false }: { tokens: TokenSummary[]; embedded?: boolean }) {
  const [result, action, pending] = useActionState<TokenActionState, FormData>(issueClipperToken, {});
  const [dismissed, setDismissed] = useState<string>();
  const [copyNotice, setCopyNotice] = useState("");
  const token = result.token === dismissed ? undefined : result.token;

  return (
    <section className={cn("surface-card overflow-hidden", !embedded && "max-w-2xl")}>
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Plug className="size-4 text-ink-2" aria-hidden="true" />
            <span className="text-body font-medium text-ink">Clipper access tokens</span>
          </div>
          <Badge tone={tokens.length > 0 ? "brass" : "neutral"}>
            <span className="font-mono tabular">{tokens.length}</span> active
          </Badge>
        </div>
      ) : (
        <div className="flex items-start gap-3.5 border-b border-line px-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunken text-ink-2">
            <Plug className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lead font-semibold text-ink">Personal API tokens</h2>
            <p className="mt-1 text-small text-ink-2">Connect the browser clipper to save postings to your tracker.</p>
          </div>
        </div>
      )}

      <div className="space-y-4 px-5 py-4">
        <form
          action={action}
          className="space-y-2"
          onSubmit={() => {
            setDismissed(result.token);
            setCopyNotice("");
          }}
        >
          <div className="flex flex-wrap items-start gap-2.5">
            <div className="min-w-48 flex-1">
              <Field label="Token name" error={result.error}>
                {(props) => (
                  <Input
                    {...props}
                    key={result.token ?? "idle"}
                    name="name"
                    placeholder="My browser clipper"
                    required
                    maxLength={80}
                  />
                )}
              </Field>
            </div>
            <Button type="submit" variant="secondary" loading={pending} className="sm:mt-[1.625rem]">
              Create token
            </Button>
          </div>
        </form>

        {token && (
          <div className="slug-in space-y-3 rounded-lg border border-brass/45 bg-brass-soft/45 p-4">
            <p className="text-small font-medium text-ink">Copy the token now. This is the only time it&rsquo;s shown.</p>
            <Field label="New personal API token">
              {(props) => <Input {...props} readOnly className="font-mono" value={token} onFocus={(event) => event.target.select()} />}
            </Field>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(token);
                    setCopyNotice("Copied.");
                  } catch {
                    setCopyNotice("Select and copy the token from the field.");
                  }
                }}
              >
                <Copy aria-hidden="true" /> Copy token
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setDismissed(token)}>
                Dismiss
              </Button>
              {copyNotice && (
                <span role="status" className="inline-flex items-center gap-1 text-small text-ink-2">
                  {copyNotice === "Copied." && <Check className="size-3.5 text-add" aria-hidden="true" />}
                  {copyNotice}
                </span>
              )}
            </div>
          </div>
        )}

        {tokens.length > 0 ? (
          <ul className="-mx-5 divide-y divide-line border-t border-line">
            {tokens.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors duration-150 hover:bg-hover/40">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 hidden size-7 shrink-0 items-center justify-center rounded-md border border-line bg-sunken text-ink-3 sm:flex">
                    <Key className="size-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 break-words">
                    <p className="text-body font-medium text-ink">{entry.name}</p>
                    <p className="mt-0.5 font-mono text-label text-ink-3 tabular">
                      Created {new Date(entry.createdAt).toISOString().slice(0, 10)} ·{" "}
                      {entry.lastUsedAt
                        ? `Last used ${new Date(entry.lastUsedAt).toISOString().slice(0, 16).replace("T", " ")} UTC`
                        : "Never used"}
                    </p>
                  </div>
                </div>
                <form
                  action={revokeClipperToken.bind(null, entry.id)}
                  onSubmit={(event) => {
                    if (!window.confirm(`Revoke “${entry.name}”?`)) event.preventDefault();
                    else setDismissed(result.token);
                  }}
                >
                  <Button type="submit" size="sm" variant="danger" aria-label={`Revoke ${entry.name}`}>
                    Revoke
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="-mx-5 border-t border-line bg-sunken/35 px-5 py-3.5 text-small text-ink-3">
            No active tokens yet. Issue one above to authorize the browser clipper without sharing your password.
          </p>
        )}
      </div>
    </section>
  );
}
