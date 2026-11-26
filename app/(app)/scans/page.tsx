import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ScanHistory } from "@/components/scan/ScanHistory";
import { buttonVariants } from "@/components/ui/Button";
import { requireOnboardedUser } from "@/lib/auth/onboarding";
import { listScans } from "@/lib/data/scans";

export const metadata: Metadata = { title: "Scan history" };

export default async function ScansPage() {
  const user = await requireOnboardedUser();
  const scans = await listScans(user.id);
  return (
    <div className="grid min-w-0 gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">Scan history</h1>
        <Link href="/scan" className={buttonVariants({ variant: "primary", className: "min-h-11 sm:min-h-9" })}><Plus aria-hidden /> New scan</Link>
      </header>
      <ScanHistory scans={scans} />
    </div>
  );
}
