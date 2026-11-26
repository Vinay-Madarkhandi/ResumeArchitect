import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { FileCheck2 } from "lucide-react";
import { DocumentView, Paper } from "@/components/paper/Paper";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getShareAccess, readSharedResume } from "@/lib/data/shares";
import { requestDetails } from "@/lib/auth/current-user";
import { shareCookieName, validShareGrant } from "@/lib/sharing/access";
import { SharePassword } from "./SharePassword";

export const metadata: Metadata = {
  title: "Shared resume",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SharedResumePage({ params }: PageProps<"/r/[slug]">) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const access = await getShareAccess(slug);
  if (!access) notFound();
  if (access.passwordHash && !validShareGrant(cookieStore.get(shareCookieName(slug))?.value, slug, access.passwordHash)) {
    return <SharePassword slug={slug} />;
  }

  const share = await readSharedResume(slug, access.passwordHash, await requestDetails());
  if (!share) notFound();

  return (
    <div className="flex min-h-dvh flex-col bg-ground">
      <header className="sticky top-0 z-30 border-b border-line bg-ground/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-sm border border-line bg-panel px-2.5 py-1 font-mono text-label text-ink-3 sm:inline-flex">
              <FileCheck2 className="size-3.5 text-brass" aria-hidden="true" />
              Shared proof sheet
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main aria-label="Shared resume" className="paper-desk flex-1 px-3 py-8 sm:px-6 sm:py-12">
        <Paper template={share.template}>
          <DocumentView doc={share.content} />
        </Paper>
      </main>
    </div>
  );
}
