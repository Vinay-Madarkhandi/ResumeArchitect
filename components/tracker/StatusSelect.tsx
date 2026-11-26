"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/Menu";
import { useToast } from "@/components/ui/Toast";
import { stageLabels, stages, type ApplicationStatus } from "@/lib/tracker/stages";
import { cn } from "@/lib/cn";

const statusDots: Record<ApplicationStatus, string> = {
  saved: "bg-ink-3",
  applied: "bg-brass",
  interviewing: "bg-query",
  offer: "bg-add",
  rejected: "bg-del",
  withdrawn: "bg-ink-3",
};

const statusPills: Record<ApplicationStatus, string> = {
  saved: "",
  applied: "border-brass/35 bg-brass-soft text-brass",
  interviewing: "border-query/35 bg-query-soft text-query",
  offer: "border-add/35 bg-add-soft text-add",
  rejected: "border-del/35 bg-del-soft text-del",
  withdrawn: "",
};

export const STATUSES = stages.map((id) => ({ id, label: stageLabels[id], dot: statusDots[id], pill: statusPills[id] }));

export function statusMeta(id: ApplicationStatus) {
  return STATUSES.find((s) => s.id === id) ?? STATUSES[0];
}

/** Where an application stands; saved immediately, refreshes the page's server data. */
export function StatusSelect({ resumeId, initial, compact }: { resumeId: string; initial: ApplicationStatus; compact?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState(initial);
  const [saving, setSaving] = useState(false);
  const meta = statusMeta(status);

  async function choose(next: ApplicationStatus) {
    if (next === status || saving) return;
    setSaving(true);
    const prev = status;
    setStatus(next);
    const res = await fetch(`/api/resumes/${resumeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationStatus: next }),
    }).catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      setStatus(prev);
      return toast("Couldn't update the status. Try again.", "error");
    }
    router.refresh();
  }

  return (
    <Menu>
      <MenuTrigger
        className={cn(
          "inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-raised text-small font-medium text-ink transition-[background-color,border-color,color] duration-150 hover:border-ink-3 hover:bg-hover data-[state=open]:bg-hover",
          compact ? "h-11 px-2 sm:h-9" : "h-11 px-3 sm:h-9",
          meta.pill,
        )}
        aria-busy={saving || undefined}
        disabled={saving}
        aria-label={`Application status: ${meta.label}. Change status`}
      >
        <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden />
        {meta.label}
        <ChevronDown className="size-3.5 text-ink-3" aria-hidden />
      </MenuTrigger>
      <MenuContent align="start" className="min-w-40">
        {STATUSES.map((s) => (
          <MenuItem key={s.id} className="min-h-11 sm:min-h-9" onSelect={() => void choose(s.id)}>
            <span className={cn("size-2 rounded-full", s.dot)} aria-hidden />
            <span className="flex-1">{s.label}</span>
            {s.id === status && <Check aria-hidden />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
