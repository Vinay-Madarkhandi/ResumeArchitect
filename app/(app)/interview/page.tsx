import type { Metadata } from "next";
import { InterviewForm } from "@/components/career/InterviewForm";
import { AnswerRubric, History, KeyMissing, PageHeading } from "@/components/career/Report";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { listInterviewSessions } from "@/lib/data/interview";
import { getProfileStatus } from "@/lib/data/profiles";
import { applicationOptions } from "@/lib/server/careerPages";

export const metadata: Metadata = { title: "Interview prep" };

export default async function InterviewPage() {
  const user = await requireOnboardedUser();
  const [profile, applications, history] = await Promise.all([
    getProfileStatus(user.id), applicationOptions(user.id), listInterviewSessions(user.id),
  ]);
  const hasKey = profile?.gemini_key_status === "valid";

  return (
    <div className="grid min-w-0 gap-5">
      <PageHeading
        title="Interview prep"
        intro="Practice behavioral, technical, and role-specific questions. Type or dictate your answers to get feedback."
      />
      {!hasKey && <KeyMissing what="write interview questions and rate your answers" />}
      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <InterviewForm applications={applications} hasKey={hasKey} />
        <div className="grid min-w-0 gap-4">
          <AnswerRubric />
          <History
            title="Practice sessions"
            href={(id) => `/interview/${id}`}
            items={history.map((item) => ({
              id: item.id,
              label: item.target_label,
              score: item.best,
              note: `${item.answers} answer${item.answers === 1 ? "" : "s"}`,
              created_at: item.created_at,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
