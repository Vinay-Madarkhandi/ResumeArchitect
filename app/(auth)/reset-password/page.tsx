import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { findToken } from "@/lib/auth/tokens";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = { title: "Reset your password", referrer: "no-referrer" } as const;

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !(await findToken(token, "reset_password"))) {
    return (
      <div>
        <span className="mb-5 inline-flex size-10 items-center justify-center rounded-lg border border-danger/30 bg-del-soft text-danger">
          <AlertTriangle className="size-5" aria-hidden="true" />
        </span>
        <AuthHeading title="This link has expired">
          Reset links work once and expire after an hour. Request a new one.
        </AuthHeading>
        <Link href="/forgot-password" className="cursor-pointer text-small font-medium text-brass hover:underline">
          Send a new link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
