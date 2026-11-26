import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import { RefreshSession } from "@/components/auth/RefreshSession";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Steps } from "@/components/onboarding/Steps";
import { requireUser } from "@/lib/auth/current-user";
import { getProfileStatus } from "@/lib/data/profiles";

export default async function OnboardingLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const finished = Boolean((await getProfileStatus(user.id))?.onboarding_completed_at);

  return (
    <div className="relative min-h-dvh bg-ground">
      <div
        aria-hidden="true"
        className="atelier-dots pointer-events-none fixed inset-0 opacity-45 [mask-image:radial-gradient(ellipse_85%_65%_at_50%_15%,#000_20%,transparent_100%)]"
      />
      <RefreshSession />
      <header className="sticky top-0 z-40 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:gap-6 sm:px-6">
          <Logo href="/dashboard" />
          {finished ? (
            <Link
              href="/resumes"
              className="mx-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-small text-ink-3 transition-colors duration-150 hover:bg-hover hover:text-ink"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to resumes
            </Link>
          ) : (
            <div className="mx-auto">
              <Steps />
            </div>
          )}
          <ThemeToggle />
        </div>
      </header>
      <AnnouncementBanner />
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">{children}</main>
    </div>
  );
}
