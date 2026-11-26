import Link from "next/link";
import { ArrowRight, FileCheck2, KeyRound, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { MatchReportDemo } from "./MatchReportDemo";
import { Container } from "./Section";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pb-20 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
      <div
        aria-hidden="true"
        className="atelier-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_80%_65%_at_50%_15%,#000_35%,transparent_100%)]"
      />
      <Container className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-x-14">
        <div className="min-w-0">
          <p className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-line bg-panel/80 px-3 py-1 font-mono text-label text-ink-2 shadow-card">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brass" aria-hidden="true" />
            <span>Self-hosted · Bring your own Gemini key · No pricing tiers</span>
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-display text-[clamp(2.35rem,4.6vw,3.85rem)] font-normal leading-[1.03] tracking-[-0.025em] text-balance text-ink"
          >
            Scan your resume against any job—
            <span className="italic text-brass">free, on your own key.</span>
          </h1>

          <p className="mt-5 max-w-[35rem] text-lead leading-relaxed text-pretty text-ink-2">
            Paste a job posting, read a deterministic match report computed in code, and tailor your lines with redline
            provenance on an authentic A4 proof sheet. Everything stays in your own database.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/sign-up" className={buttonVariants({ variant: "primary", size: "lg" })}>
              Scan a resume <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="#report" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              See what the report covers
            </Link>
          </div>

          <p className="mt-4 text-small text-ink-3">
            <Link
              href="/sign-in"
              className="cursor-pointer font-medium text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-brass"
            >
              Already have one? Sign in
            </Link>
          </p>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6 text-small text-ink-3">
            <li className="flex items-center gap-2">
              <FileCheck2 className="size-4 shrink-0 text-brass" aria-hidden="true" />
              <span>Deterministic match rubric</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-add" aria-hidden="true" />
              <span>Parser-safe A4 proof sheet</span>
            </li>
            <li className="flex items-center gap-2">
              <KeyRound className="size-4 shrink-0 text-brass" aria-hidden="true" />
              <span>AES-256-GCM key storage</span>
            </li>
          </ul>
        </div>

        <MatchReportDemo />
      </Container>
    </section>
  );
}
