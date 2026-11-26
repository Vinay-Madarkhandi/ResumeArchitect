import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import { RefreshSession } from "@/components/auth/RefreshSession";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import type { ReactNode } from "react";
import { AppHeader } from "@/components/layout/AppHeader";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireOnboardedUser();

  return (
    <div className="min-h-dvh bg-ground text-ink">
      <RefreshSession />
      <AppHeader email={user.email} admin={user.role === "admin"} />
      <AnnouncementBanner />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-7 sm:px-6 sm:pt-9">{children}</main>
    </div>
  );
}
