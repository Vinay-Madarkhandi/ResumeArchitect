import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { findToken } from "@/lib/auth/tokens";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata = { title: "Verify your email", referrer: "no-referrer" } as const;

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const { token, change } = await searchParams;
  const changing = change === "1";
  if (typeof token !== "string" || !(await findToken(token, changing ? "change_email" : "verify_email"))) {
    return (
      <div>
        <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-danger/30 bg-del-soft text-danger">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <AuthHeading title="This link isn't valid">
          Verification links expire. Sign in, or sign up again to get a fresh link.
        </AuthHeading>
        <Link href="/sign-in" className="cursor-pointer text-small font-medium text-brass hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }
  return <VerifyEmailForm token={token} changing={changing} />;
}
