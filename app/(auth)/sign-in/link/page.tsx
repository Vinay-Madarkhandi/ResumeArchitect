import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { findToken } from "@/lib/auth/tokens";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SignInLinkForm } from "@/components/auth/SignInLinkForm";

export const metadata = { title: "Sign in", referrer: "no-referrer" } as const;

export default async function SignInLinkPage({ searchParams }: PageProps<"/sign-in/link">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !(await findToken(token, "sign_in"))) {
    return (
      <div>
        <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-danger/30 bg-del-soft text-danger">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <AuthHeading title="This link isn't valid">
          Sign-in links work once, for 15 minutes. Request a new one from the sign-in page.
        </AuthHeading>
        <Link href="/sign-in" className="cursor-pointer text-small font-medium text-brass hover:underline">
          Back to sign in
        </Link>
      </div>
    );
  }
  return <SignInLinkForm token={token} />;
}
