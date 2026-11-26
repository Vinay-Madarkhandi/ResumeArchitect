import type { Metadata } from "next";
import { CoverLetterForm } from "@/components/career/CoverLetterForm";
import { History, KeyMissing, PageHeading } from "@/components/career/Report";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { listCoverLetterScans } from "@/lib/data/cover-letter-scans";
import { getProfileStatus } from "@/lib/data/profiles";
import { listApplications } from "@/lib/data/resumes";
import { applicationLabel } from "@/lib/server/careerPages";

export const metadata: Metadata = { title: "Cover letter scan" };

export default async function CoverLetterScanPage({ searchParams }: PageProps<"/cover-letter">) {
  const { application } = await searchParams;
  const user = await requireOnboardedUser();
  const [profile, applications, history] = await Promise.all([
    getProfileStatus(user.id), listApplications(user.id), listCoverLetterScans(user.id),
  ]);
  const hasKey = profile?.gemini_key_status === "valid";

  return (
    <div className="grid min-w-0 gap-5">
      <PageHeading
        title="Cover letter scan"
        intro="Check how closely your letter fits the role. Review keyword coverage, specific evidence, and phrases worth rewriting."
      />
      {!hasKey && <KeyMissing what="scan against a pasted job post" />}
      <CoverLetterForm
        applications={applications.map((item) => ({ id: item.id, label: applicationLabel(item), letter: item.cover_letter }))}
        hasKey={hasKey}
        preselect={typeof application === "string" ? application : null}
        history={
          <History
            title="Past scans"
            href={(id) => `/cover-letter/${id}`}
            items={history.map((item) => ({ id: item.id, label: item.target_label, score: item.score, created_at: item.created_at }))}
          />
        }
      />
    </div>
  );
}
