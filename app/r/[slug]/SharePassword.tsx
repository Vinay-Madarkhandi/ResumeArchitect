"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { unlockResumeShare } from "@/app/actions/shares";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function SharePassword({ slug }: { slug: string }) {
  const [error, action, pending] = useActionState(unlockResumeShare.bind(null, slug), "");

  return (
    <div className="relative flex min-h-dvh flex-col bg-ground">
      <div
        aria-hidden="true"
        className="atelier-dots pointer-events-none fixed inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_28%,#000_25%,transparent_100%)]"
      />
      <header className="relative z-10 border-b border-line bg-ground/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-8">
          <Logo />
          <ThemeToggle />
        </div>
      </header>
      <div className="relative z-10 flex flex-1 items-start justify-center px-4 pb-16 pt-[8vh]">
        <main className="surface-card relative w-full max-w-[26rem] overflow-hidden p-6 sm:p-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-brass" />
          <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-brass/30 bg-brass-soft text-brass">
            <Lock className="size-5" aria-hidden="true" />
          </span>
          <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Protected resume</h1>
          <p className="mt-2 text-body leading-relaxed text-ink-2">
            Enter the password from the person who shared this resume.
          </p>
          <form action={action} className="mt-6 grid gap-4">
            <Field label="Password" error={error || undefined}>
              {(props) => (
                <Input {...props} name="password" type="password" required maxLength={1024} autoComplete="current-password" />
              )}
            </Field>
            <Button type="submit" variant="primary" size="lg" loading={pending} className="w-full">
              View resume
            </Button>
          </form>
        </main>
      </div>
    </div>
  );
}
