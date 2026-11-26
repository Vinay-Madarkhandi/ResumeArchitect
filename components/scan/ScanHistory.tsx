"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileSearch, RefreshCw, Trash2 } from "lucide-react";
import { deleteScanAction, rescanAction } from "@/app/actions/scans";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent } from "@/components/ui/Dialog";
import { Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { TARGET_MATCH_RATE } from "@/lib/report/matchReport";
import type { ScanSummary } from "@/lib/data/scans";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function ScanHistory({ scans }: { scans: ScanSummary[] }) {
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<ScanSummary | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();
  const terms = query.toLowerCase().trim().split(/\s+/);
  const rows = scans.filter((scan) => {
    const text = [scan.jobTitle || "Untitled job", scan.company, scan.resumeLabel].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });

  async function rescan(id: string) {
    setBusy(id);
    try {
      const result = await rescanAction(id);
      if (result.ok) router.push(`/scan/${result.id}`);
      else toast(result.error, "error");
    } catch {
      toast("Couldn't re-scan. Try again.", "error");
    } finally {
      setBusy(null);
    }
  }

  async function remove(scan: ScanSummary) {
    setBusy(scan.id);
    try {
      const result = await deleteScanAction(scan.id);
      if (!result.ok) return toast(result.error, "error");
      setDeleting(null);
      toast("Scan deleted.", "success");
    } catch {
      toast("Couldn't delete the scan. Try again.", "error");
    } finally {
      setBusy(null);
    }
  }

  if (!scans.length) return (
    <div className="surface-card flex items-center gap-3 p-5 text-body text-ink-2">
      <FileSearch className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
      Your completed scans will appear here.
    </div>
  );

  return (
    <div className="grid min-w-0 gap-4">
      <div className="surface-card flex flex-wrap items-end justify-between gap-3 p-4">
        <Field label="Filter by job, company, or resume">
          {(props) => <Input {...props} type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 sm:min-h-9" />}
        </Field>
        <p role="status" className="text-small text-ink-2"><span className="font-mono tabular">{rows.length}</span> {rows.length === 1 ? "scan" : "scans"}</p>
      </div>
      {rows.length ? (
        <div role="region" aria-label="Past scans" tabIndex={0} className="surface-card overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-small">
            <thead className="border-b border-line bg-sunken text-ink-2">
              <tr>{["Date", "Job", "Resume", "Match rate", "Actions"].map((label) => <th key={label} scope="col" className="px-4 py-3 font-medium">{label}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((scan) => (
                <tr key={scan.id} className="border-b border-line transition-colors duration-150 last:border-b-0 hover:bg-hover">
                  <td className="relative whitespace-nowrap py-3 pl-8 pr-4 text-ink-2">
                    <span className="absolute inset-y-0 left-4 w-px bg-line-strong" aria-hidden="true" />
                    <span className="absolute left-4 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line-strong bg-raised" aria-hidden="true" />
                    <time className="tabular" dateTime={scan.createdAt}>{dateFormat.format(new Date(scan.createdAt))}</time>
                  </td>
                  <th scope="row" className="max-w-64 px-4 py-3 font-medium wrap-anywhere">
                    <Link href={`/scan/${scan.id}`} className="inline-flex min-h-11 cursor-pointer items-center text-brass underline decoration-transparent transition-colors duration-150 hover:decoration-current sm:min-h-9">{scan.jobTitle || "Untitled job"}</Link>
                    {scan.company && <span className="block text-label font-normal text-ink-3">{scan.company}</span>}
                  </th>
                  <td className="max-w-52 px-4 py-3 wrap-anywhere text-ink-2">{scan.resumeLabel}</td>
                  <td className="px-4 py-3">
                    <Badge tone={scan.matchRate >= TARGET_MATCH_RATE ? "add" : "neutral"} className="font-mono tabular">{scan.matchRate}%</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="min-h-11 sm:min-h-9" loading={busy === scan.id && !deleting} disabled={busy !== null} onClick={() => void rescan(scan.id)}>
                        <RefreshCw aria-hidden /> Re-scan
                      </Button>
                      <Button size="sm" variant="ghost" className="min-h-11 sm:min-h-9" disabled={busy !== null} onClick={() => setDeleting(scan)}>
                        <Trash2 aria-hidden /> Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="surface-card p-4 text-body text-ink-2">No scans match that filter.</p>}
      <Dialog open={!!deleting} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}>
        <DialogContent title="Delete this scan?" description="The match report will be removed from your history.">
          <div className="flex justify-end gap-2">
            <Button className="min-h-11 sm:min-h-9" disabled={busy !== null} onClick={() => setDeleting(null)}>Cancel</Button>
            <Button className="min-h-11 sm:min-h-9" loading={busy !== null} variant="danger" onClick={() => deleting && void remove(deleting)}>Delete scan</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
