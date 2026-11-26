import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";
import { ScanForm } from "@/components/scan/ScanForm";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { getJobDescription, listScanTargets } from "@/lib/data/job-descriptions";
import { getProfileStatus } from "@/lib/data/profiles";
import { listResumes } from "@/lib/data/resumes";
import { TARGET_MATCH_RATE } from "@/lib/report/matchReport";

export const metadata: Metadata = { title: "Resume scanner" };

export default async function ScanPage({ searchParams }: PageProps<"/scan">) {
  const { job, resume } = await searchParams;
  const user = await requireOnboardedUser();
  const [resumes, targets, profile, requestedJob] = await Promise.all([
    listResumes(user.id), listScanTargets(user.id), getProfileStatus(user.id),
    typeof job === "string" ? getJobDescription(user.id, job) : null,
  ]);
  if (requestedJob && !targets.some((target) => target.id === requestedJob.id)) {
    targets.unshift({
      id: requestedJob.id, title: requestedJob.job_title || "Untitled job",
      company: requestedJob.company, hasFacts: requestedJob.job_facts !== null,
    });
  }

  // The default master first, then the most recently edited.
  const resumeOptions = resumes
    .filter((r) => r.status !== "archived" && (r.kind === "tailored" || r.is_default))
    .sort((a, b) => Number(b.is_default) - Number(a.is_default))
    .map((r) => ({ id: r.id, label: r.kind === "master" ? `${r.title} (master)` : r.title }));
  const jobOptions = targets.map((t) => ({ id: t.id, label: t.company ? `${t.title} · ${t.company}` : t.title, hasFacts: t.hasFacts }));

  return (
    <div className="grid min-w-0 gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div className="min-w-0">
          <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Resume scanner</h1>
          <p className="mt-1 max-w-prose text-body text-ink-2">
            Compare your resume with a job post. See which skills match and what an applicant tracking system can read.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="tabular">Target {TARGET_MATCH_RATE}%</Badge>
          <Link href="/scans" className={buttonVariants({ variant: "ghost", size: "md", className: "min-h-11 sm:min-h-9" })}>
            <History aria-hidden="true" /> Scan history
          </Link>
        </div>
      </header>
      <ScanForm
        resumes={resumeOptions}
        jobs={jobOptions}
        hasKey={profile?.gemini_key_status === "valid"}
        initialJobId={typeof job === "string" ? job : null}
        initialResumeId={typeof resume === "string" ? resume : null}
      />
    </div>
  );
}
