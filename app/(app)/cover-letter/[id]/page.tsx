import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, PenLine, RefreshCw } from "lucide-react";
import { CheckList, KeywordList, ScoreCard } from "@/components/career/Report";
import { buttonVariants } from "@/components/ui/Button";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { clicheSpans } from "@/lib/career/coverLetter";
import { getCoverLetterScan } from "@/lib/data/cover-letter-scans";
import { formatRelativeTime } from "@/lib/formatRelativeTime";
import { CoverLetterReportSchema } from "@/lib/schemas/career";

export const metadata: Metadata = { title: "Cover letter scan" };

export default async function CoverLetterReportPage({ params }: PageProps<"/cover-letter/[id]">) {
  const { id } = await params;
  const user = await requireOnboardedUser();
  const scan = await getCoverLetterScan(user.id, id);
  const report = CoverLetterReportSchema.safeParse(scan?.report);
  if (!scan || !report.success) notFound();

  return (
    <div className="grid min-w-0 gap-5">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <Link href="/cover-letter" className={buttonVariants({ variant: "ghost", className: "min-h-11 px-2 sm:min-h-9" })}>
            <ArrowLeft aria-hidden="true" /> Cover letter scan
          </Link>
          <h1 className="mt-2 text-page font-semibold tracking-[-0.02em] wrap-anywhere text-ink">{scan.target_label}</h1>
          <p className="mt-1.5 text-body text-ink-2">Scanned {formatRelativeTime(scan.created_at)}.</p>
        </div>
        {scan.resume_id && (
          <div className="flex flex-wrap gap-2">
            <Link href={`/resumes/${scan.resume_id}?view=letter`} className={buttonVariants({ className: "min-h-11 sm:min-h-9" })}>
              <PenLine aria-hidden /> Edit the letter
            </Link>
            <Link href={`/cover-letter?application=${scan.resume_id}`} className={buttonVariants({ className: "min-h-11 sm:min-h-9", variant: "ghost" })}>
              <RefreshCw aria-hidden /> Scan again
            </Link>
          </div>
        )}
      </header>
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid min-w-0 gap-4">
          <section aria-labelledby="letter-heading" className="surface-card min-w-0 p-4 sm:p-5">
            <h2 id="letter-heading" className="border-b border-line pb-3 text-title font-semibold tracking-[-0.015em] text-ink">
              The letter{report.data.cliches.length > 0 && <span className="ml-2 inline-block text-small font-normal text-ink-3">Clichés struck through</span>}
            </h2>
            <div className="mt-4 rounded-lg border border-line bg-sunken p-4 sm:px-6">
              <p className="max-w-prose whitespace-pre-wrap text-body wrap-anywhere text-ink">
                {clicheSpans(scan.letter, report.data.cliches).map((span, i) =>
                  span.cliche ? (
                    <del key={i} title="Cliché" className="rounded-[2px] bg-del-soft text-del decoration-del decoration-[1.5px]">
                      {span.text}
                    </del>
                  ) : (
                    <span key={i}>{span.text}</span>
                  ),
                )}
              </p>
            </div>
          </section>
          <CheckList title="Letter checks" checks={report.data.checks} />
          <KeywordList hits={report.data.keywords} />
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <ScoreCard score={report.data.score} label="Letter match" context={`${report.data.words} words`} />
        </aside>
      </div>
    </div>
  );
}
