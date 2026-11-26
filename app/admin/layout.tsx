import { AnnouncementBanner } from "@/components/layout/AnnouncementBanner";
import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { RefreshSession } from "@/components/auth/RefreshSession";
import { AppHeader } from "@/components/layout/AppHeader";
import { requireAdmin } from "@/lib/admin/authorization";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdmin();
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <RefreshSession />
      <AppHeader email={user.email} admin />
      <AnnouncementBanner />
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <AdminNav />
        <main className="pb-16 pt-6">{children}</main>
      </div>
    </div>
  );
}
