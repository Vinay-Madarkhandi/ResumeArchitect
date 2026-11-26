import { getProfileStatus } from "@/lib/data/profiles";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/current-user";
import type { Metadata } from "next";
import { KeyRound, ShieldCheck, Sparkles } from "lucide-react";
import { ConnectStep } from "@/components/onboarding/ConnectStep";

export const metadata: Metadata = { title: "Connect Gemini" };

export default async function ConnectPage() {
  const user = await requireUser();
  const profile = await getProfileStatus(user.id);
  if (profile?.onboarding_completed_at) redirect("/dashboard");

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-8 md:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
      <div className="min-w-0">
        <p className="font-mono text-label font-medium uppercase tracking-widest text-brass">Step 01 · Setup</p>
        <h1 className="mt-2 text-page font-semibold tracking-[-0.02em] text-ink">Bring your own Gemini key</h1>
        <p className="mt-3 max-w-prose text-lead leading-relaxed text-ink-2">
          ResumeArchitect is free to use. Its AI steps run on your own Google key, so you control the cost and where
          your text goes. Connect it now to scan a job as soon as your resume is in, or start with your resume and
          connect the key later.
        </p>
        <div className="mt-8">
          <ConnectStep status={profile?.gemini_key_status ?? "not_configured"} last4={profile?.gemini_key_last4 ?? null} />
        </div>
      </div>

      <aside className="surface-card p-5 text-small text-ink-2">
        <div className="flex items-center gap-2 border-b border-line pb-3">
          <KeyRound className="size-4 text-brass" aria-hidden="true" />
          <h2 className="text-body font-semibold text-ink">Get a key in a minute</h2>
        </div>
        <ol className="mt-3.5 flex list-decimal flex-col gap-2 pl-4 marker:font-mono marker:text-brass">
          <li>Open Google AI Studio and sign in with a Google account.</li>
          <li>Choose &ldquo;Create API key&rdquo;.</li>
          <li>Copy the key (it starts with &ldquo;AIza&rdquo;) and paste it here.</li>
        </ol>

        <div className="mt-5 border-t border-line pt-4">
          <h2 className="flex items-center gap-2 text-body font-semibold text-ink">
            <Sparkles className="size-4 text-brass" aria-hidden="true" />
            <span>What it&rsquo;s used for</span>
          </h2>
          <p className="mt-2 leading-relaxed">
            Reading each job post once, rebuilding uploaded resumes, rewriting lines, and the career tools. Nothing runs
            unless you start it. Match reports are computed in code, so you can rescan a job you&rsquo;ve already read
            without a key.
          </p>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <h2 className="flex items-center gap-2 text-body font-semibold text-ink">
            <ShieldCheck className="size-4 text-add" aria-hidden="true" />
            <span>What happens next</span>
          </h2>
          <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-4 marker:font-mono marker:text-ink-3">
            <li>Add your resume: import a file or build one.</li>
            <li>Scan it against a job and read the match report.</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}
