"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="atelier-grid flex min-h-dvh flex-col items-center justify-center bg-ground px-4 py-12 text-ink">
      <div className="surface-card w-full max-w-md overflow-hidden">
        <span aria-hidden="true" className="block h-[2px] bg-danger" />
        <div className="flex flex-col items-center p-8 text-center">
          <Logo />
          <div className="mt-6 flex size-11 items-center justify-center rounded-lg border border-danger/30 bg-del-soft text-danger">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-page font-semibold tracking-[-0.02em] text-ink">Something broke on this page</h1>
          <p className="mt-2 text-body text-ink-2">
            Your saved work is safe. Try rendering the view again, or return to your dashboard.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Button variant="primary" onClick={reset}>
              <RotateCcw aria-hidden="true" /> Try again
            </Button>
            <Link href="/dashboard" className={buttonVariants({ variant: "secondary" })}>
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
