"use client";

import { useActionState } from "react";
import { Bell } from "lucide-react";
import { updateTrackerReminders } from "@/app/actions/tracker";
import { Button } from "@/components/ui/Button";

export function TrackerReminders({ enabled }: { enabled: boolean }) {
  const [message, action, pending] = useActionState(updateTrackerReminders, "");
  return (
    <section className="surface-card max-w-2xl overflow-hidden">
      <div className="flex items-start gap-3.5 border-b border-line px-5 py-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-sunken text-ink-2">
          <Bell className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lead font-semibold text-ink">Job tracker reminders</h2>
          <p className="mt-1 text-small text-ink-2">The digest runs at 08:00 UTC and includes interviews and follow-ups due that day.</p>
        </div>
      </div>
      <form action={action} className="space-y-3.5 px-5 py-4">
        <label className="flex w-fit cursor-pointer items-center gap-2.5 text-body text-ink">
          <input type="checkbox" name="enabled" defaultChecked={enabled} className="size-4 cursor-pointer accent-brass" />
          <span>Email me a daily digest</span>
        </label>
        <div className="flex items-center gap-3">
          <Button type="submit" size="sm" loading={pending}>
            Save reminders
          </Button>
          {message && (
            <p role="status" className="text-small text-ink-2">
              {message}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
