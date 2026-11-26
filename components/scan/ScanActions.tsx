"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Columns3, Download, PenLine, RefreshCw, PencilRuler } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { rescanAction, scanResumeAction, trackScannedJob } from "@/app/actions/scans";

type Busy = "optimize" | "edit" | "rescan" | "track" | null;

const actionSize = "min-h-11 sm:min-h-9";

/** Actions for this report and the application it belongs to. */
export function ScanActions({ scanId, tracked, jobId }: { scanId: string; tracked: boolean; jobId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<Busy>(null);

  async function open(intent: "optimize" | "edit") {
    setBusy(intent);
    const result = await scanResumeAction(scanId).catch(() => null);
    if (!result?.ok) {
      setBusy(null);
      return toast(result?.error ?? "Couldn’t open this resume. Try again.", "error");
    }
    router.push(intent === "optimize"
      ? `/new?job=${result.jobId}&resume=${result.resumeId}`
      : `/resumes/${result.resumeId}?view=edit&job=${result.jobId}`);
  }

  async function rescan() {
    setBusy("rescan");
    const result = await rescanAction(scanId).catch(() => null);
    setBusy(null);
    if (!result?.ok) return toast(result?.error ?? "Couldn’t re-scan. Try again.", "error");
    router.push(`/scan/${result.id}`);
  }

  async function track() {
    setBusy("track");
    const result = await trackScannedJob(scanId).catch(() => null);
    setBusy(null);
    if (!result?.ok) return toast(result?.error ?? "Couldn’t track this job. Try again.", "error");
    toast("Added to your job tracker.", "success");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
      <Button className={actionSize} variant="primary" loading={busy === "optimize"} disabled={busy !== null} onClick={() => void open("optimize")}>
        <PencilRuler aria-hidden /> Optimize with AI
      </Button>
      <Button className={actionSize} loading={busy === "edit"} disabled={busy !== null} onClick={() => void open("edit")}>
        <PenLine aria-hidden /> Edit and re-scan
      </Button>
      <Button className={actionSize} variant="ghost" loading={busy === "rescan"} disabled={busy !== null} onClick={() => void rescan()}
        title="Scan your current resume against this job again">
        <RefreshCw aria-hidden /> Re-scan
      </Button>
      {tracked ? (
        <Link href={`/tracker?job=${jobId}`} className={buttonVariants({ variant: "ghost", className: actionSize })}>
          <Columns3 aria-hidden /> In tracker
        </Link>
      ) : (
        <Button className={actionSize} variant="ghost" loading={busy === "track"} disabled={busy !== null} onClick={() => void track()}>
          <Columns3 aria-hidden /> Track this job
        </Button>
      )}
      <a href={`/api/scans/${scanId}/download`} download
        className={buttonVariants({ variant: "ghost", className: actionSize })}>
        <Download aria-hidden /> Download
      </a>
    </div>
  );
}
