"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { requestSignInLink, signIn } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { AuthHeading, FormError } from "@/components/auth/AuthHeading";
import { safeRedirect } from "@/lib/safeRedirect";
import { useHydrated } from "@/lib/useHydrated";

export function SignInView() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [offerLink, setOfferLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result = await signIn(email, password, code);
      if (result.needsCode || result.error) {
        setNeedsCode(Boolean(result.needsCode));
        setOfferLink(Boolean(result.offerLink));
        setError(result.error ?? null);
        return;
      }
      router.push(safeRedirect(searchParams.get("redirect")));
      router.refresh();
    } catch {
      setError("Couldn't sign in. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function sendLink() {
    setError(null);
    setPending(true);
    try {
      await requestSignInLink(email, searchParams.get("redirect") ?? "");
      setLinkSent(true);
    } catch {
      setError("Couldn't send the link. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (linkSent) {
    return (
      <div>
        <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-brass/30 bg-brass-soft text-brass">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <AuthHeading title="Check your email">
          If an account exists for <span className="font-medium text-ink">{email}</span>, a sign-in link is on its way.
          It works once, for 15 minutes.
        </AuthHeading>
        <Link
          href="/sign-in"
          onClick={() => setLinkSent(false)}
          className="cursor-pointer text-small font-medium text-brass hover:underline"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Sign in">Pick up where you left off.</AuthHeading>
      {searchParams.get("reset") === "1" && (
        <p role="status" className="mb-4 rounded-md border border-add/30 bg-add-soft px-3 py-2 text-small text-ink">
          Password updated. Sign in using your new password.
        </p>
      )}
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
        <Field label="Password">
          {(p) => (
            <Input
              {...p}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>
        {needsCode && (
          <Field label="Authenticator or recovery code">
            {(p) => (
              <Input
                {...p}
                autoComplete="one-time-code"
                className="font-mono"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            )}
          </Field>
        )}
        <FormError>{error}</FormError>
        {offerLink ? (
          <Button type="button" variant="primary" size="lg" loading={pending} className="mt-1 w-full" onClick={sendLink}>
            Email me a sign-in link
          </Button>
        ) : (
          <Button type="submit" variant="primary" size="lg" loading={pending} className="mt-1 w-full">
            Sign in
          </Button>
        )}
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-5 text-small">
        <Link
          href="/forgot-password"
          className="cursor-pointer text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
        >
          Forgot password?
        </Link>
        <Link href="/sign-up" className="cursor-pointer font-medium text-brass hover:underline">
          Create an account
        </Link>
      </div>
    </>
  );
}
