"use client";

import { useActionState, useId } from "react";
import { Bell, CircleCheck } from "lucide-react";
import { updateTrackerReminders } from "@/app/actions/tracker";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function TrackerReminders({ enabled, embedded = false }: { enabled: boolean; embedded?: boolean }) {
  const [message, action, pending] = useActionState(updateTrackerReminders, "");
  const checkboxId = useId();

  return (
    <section className={cn("surface-card overflow-hidden", !embedded && "max-w-2xl")}>
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Bell className="size-4 text-ink-2" aria-hidden="true" />
            <span className="text-body font-medium text-ink">Daily digest schedule</span>
          </div>
          <Badge tone={enabled ? "add" : "neutral"}>08:00 UTC</Badge>
        </div>
      ) : (
        <div className="flex items-start gap-3.5 border-b border-line px-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunken text-ink-2">
            <Bell className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lead font-semibold text-ink">Job tracker reminders</h2>
            <p className="mt-1 text-small text-ink-2">The digest runs at 08:00 UTC and includes interviews and follow-ups due that day.</p>
          </div>
        </div>
      )}

      <form action={action} className="space-y-4 px-5 py-4">
        <div className="flex items-start gap-3 rounded-lg border border-line bg-sunken/55 p-3.5 transition-colors duration-150 hover:border-line-strong has-[:checked]:border-brass/45 has-[:checked]:bg-brass-soft/25">
          <input
            id={checkboxId}
            type="checkbox"
            name="enabled"
            defaultChecked={enabled}
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-brass"
          />
          <div className="min-w-0 flex-1">
            <label htmlFor={checkboxId} className="block cursor-pointer text-body font-medium text-ink">
              Email me a daily digest
            </label>
            <p className="mt-0.5 text-small text-ink-2">
              Receive a morning summary when interviews or follow-up dates in your job tracker fall on today.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" loading={pending}>
            Save reminders
          </Button>
          {message && (
            <p role="status" className="inline-flex items-center gap-1.5 text-small text-ink-2">
              <CircleCheck className="size-3.5 text-add" aria-hidden="true" />
              <span>{message}</span>
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
