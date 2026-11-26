import Link from "next/link";
import { ArrowRight, FileQuestion } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="atelier-grid flex min-h-dvh flex-col items-center justify-center bg-ground px-4 py-12 text-ink">
      <div className="surface-card w-full max-w-md overflow-hidden">
        <span aria-hidden="true" className="block h-[2px] bg-brass" />
        <div className="flex flex-col items-center p-8 text-center">
          <Logo />
          <div className="mt-6 flex size-11 items-center justify-center rounded-lg border border-line-strong bg-sunken text-brass">
            <FileQuestion className="size-5" aria-hidden="true" />
          </div>
          <p className="mt-4 font-mono text-label uppercase tracking-[0.12em] text-ink-3 tabular">404 · Not found</p>
          <h1 className="mt-1.5 text-page font-semibold tracking-[-0.02em] text-ink">That page isn&rsquo;t here</h1>
          <p className="mt-2 text-body text-ink-2">The link may be old, or the resume was deleted.</p>
          <Link href="/dashboard" className={`${buttonVariants({ variant: "primary" })} mt-6`}>
            Go to your applications <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
