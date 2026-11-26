import Link from "next/link";
import { PenLine } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { getProfileStatus } from "@/lib/data/profiles";
import { requireUser } from "@/lib/auth/current-user";
import type { Metadata } from "next";
import { ImportResume } from "@/components/onboarding/ImportResume";

export const metadata: Metadata = { title: "Add your resume" };

export default async function ResumeStepPage() {
  const user = await requireUser();
  const profile = await getProfileStatus(user.id);
  const replacing = Boolean(profile?.onboarding_completed_at);

  return (
    <div className="mx-auto max-w-2xl">
      <p className="font-mono text-label font-medium uppercase tracking-widest text-brass">
        {replacing ? "Master library" : "Step 02 · Master Copy"}
      </p>
      <h1 className="mt-2 text-page font-semibold tracking-[-0.02em] text-ink">
        {replacing ? "Replace your master resume" : "Add your current resume"}
      </h1>
      <p className="mt-3 text-lead leading-relaxed text-ink-2">
        This becomes your master copy. Every application starts from it, and it is never changed by tailoring.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link href="/onboarding/build" className={buttonVariants({ variant: "secondary" })}>
          <PenLine className="size-4 text-brass" aria-hidden="true" />
          Build a resume from scratch
        </Link>
      </div>
      <div className="mt-8">
        <ImportResume hasKey={profile?.gemini_key_status === "valid"} next="/onboarding/review" />
      </div>
    </div>
  );
}
