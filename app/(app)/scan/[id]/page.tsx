import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import { ReportSections } from "@/components/scan/ReportSections";
import { ScanActions } from "@/components/scan/ScanActions";
import { Breakdown, MatchRateFigure } from "@/components/scan/reportParts";
import { buttonVariants } from "@/components/ui/Button";
import { detectAts } from "@/lib/ats";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { getScan } from "@/lib/data/scans";

export const metadata: Metadata = { title: "Match report" };

export default async function MatchReportPage({ params }: PageProps<"/scan/[id]">) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const scan = await getScan(user.id, id);
  if (!scan) notFound();
  const { report } = scan;
  const ats = detectAts({ text: scan.jobText, url: scan.jobUrl });

  return (
    <div className="grid min-w-0 gap-5">
      <header className="grid min-w-0 gap-4">
        <Link href="/scans" className={buttonVariants({ variant: "ghost", className: "min-h-11 w-fit px-2 sm:min-h-9" })}>
          <ArrowLeft aria-hidden="true" /> Scan history
        </Link>
        <div className="surface-card grid min-w-0 gap-5 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(17rem,23rem)] md:items-center">
          <div className="min-w-0 wrap-anywhere">
            <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Match report</h1>
            <p className="mt-2 text-title font-medium text-ink">{scan.jobTitle || "Untitled job"}</p>
            {scan.company && <p className="text-body text-ink-2">{scan.company}</p>}
            <p className="mt-3 flex items-start gap-2 text-small text-ink-2">
              <FileText className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden="true" />
              <span>
                {scan.resumeLabel} · <time className="tabular" dateTime={scan.createdAt}>
                  {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(scan.createdAt))}
                </time>
              </span>
            </p>
          </div>
          <div className="min-w-0 border-t border-line pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
            {report.breakdown ? <MatchRateFigure rate={report.matchRate} target={report.verdict.target} /> : (
              <p className="text-small text-ink-2"><strong className="font-mono text-page text-ink tabular">{scan.matchRate}%</strong> match</p>
            )}
          </div>
        </div>
        <ScanActions scanId={id} tracked={scan.tracked} jobId={scan.jobId} />
      </header>
      {report.breakdown ? (
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <section aria-labelledby="score-breakdown" className="surface-card min-w-0 p-4 lg:sticky lg:top-20">
            <h2 id="score-breakdown" className="mb-3 text-title font-semibold tracking-[-0.015em]">Score breakdown</h2>
            <Breakdown components={report.breakdown} />
          </section>
          <ReportSections report={report} ats={ats} />
        </div>
      ) : (
        <p className="surface-card p-5 text-body text-ink-2">Re-scan to get a full breakdown with the current scoring model.</p>
      )}
    </div>
  );
}
