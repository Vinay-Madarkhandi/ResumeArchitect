"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { forgotPassword } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { AuthHeading, FormError } from "@/components/auth/AuthHeading";
import { useHydrated } from "@/lib/useHydrated";

export default function ForgotPasswordPage() {
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      setError("Couldn't process the request. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div>
        <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-brass/30 bg-brass-soft text-brass">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <AuthHeading title="Check your email">
          If an account exists for <span className="font-medium text-ink">{email}</span>, a reset link is on its way.
        </AuthHeading>
        <Link href="/sign-in" className="cursor-pointer text-small font-medium text-brass hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Reset your password">We&rsquo;ll email you a link to choose a new one.</AuthHeading>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate data-hydrated={hydrated || undefined}>
        <Field label="Email">
          {(p) => (
            <Input
              {...p}
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}
        </Field>
        <FormError>{error}</FormError>
        <Button type="submit" variant="primary" size="lg" loading={pending} className="mt-1 w-full">
          Send reset link
        </Button>
      </form>
      <div className="mt-6 border-t border-line pt-5">
        <Link
          href="/sign-in"
          className="cursor-pointer text-small text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
        >
          Back to sign in
        </Link>
      </div>
    </>
  );
}
