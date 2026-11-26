import type { Metadata } from "next";
import { History, KeyMissing, PageHeading } from "@/components/career/Report";
import { LinkedInForm } from "@/components/career/LinkedInForm";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { listLinkedInReviews } from "@/lib/data/linkedin-reviews";
import { getProfileStatus } from "@/lib/data/profiles";
import { applicationOptions } from "@/lib/server/careerPages";

export const metadata: Metadata = { title: "LinkedIn review" };

export default async function LinkedInPage() {
  const user = await requireOnboardedUser();
  const [profile, applications, history] = await Promise.all([
    getProfileStatus(user.id), applicationOptions(user.id), listLinkedInReviews(user.id),
  ]);
  const hasKey = profile?.gemini_key_status === "valid";

  return (
    <div className="grid min-w-0 gap-5">
      <PageHeading
        title="LinkedIn review"
        intro="Review your headline, About section, experience, and skills. Add a target role to see which keywords your profile covers."
      />
      {!hasKey && <KeyMissing what="measure against a pasted job post or role, and get headline and About suggestions" />}
      <LinkedInForm
        applications={applications}
        hasKey={hasKey}
        history={
          <History
            title="Past reviews"
            href={(id) => `/linkedin/${id}`}
            items={history.map((item) => ({ id: item.id, label: item.target_label ?? "No target", score: item.score, created_at: item.created_at }))}
          />
        }
      />
    </div>
  );
}
