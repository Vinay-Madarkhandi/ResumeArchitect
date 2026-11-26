import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { Container } from "./Section";
import { SECTION_LINKS } from "./SiteHeader";

export function ClosingCta() {
  return (
    <section aria-labelledby="closing-title" className="pb-20 lg:pb-28">
      <Container>
        <div className="surface-card relative overflow-hidden p-8 sm:p-12 lg:p-16">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-brass" />
          <div
            aria-hidden="true"
            className="atelier-dots pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_60%_70%_at_90%_20%,#000_20%,transparent_100%)]"
          />
          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 font-mono text-label font-medium uppercase tracking-widest text-brass">
                Ready for your next application
              </p>
              <h2
                id="closing-title"
                className="font-display text-[clamp(2.1rem,4vw,3.35rem)] font-normal leading-[1.04] tracking-[-0.025em] text-balance text-ink"
              >
                Built for the recruiter&rsquo;s eye.
                <br />
                <span className="italic text-brass">Structured for the parser.</span>
              </h2>
              <p className="mt-4 max-w-[33rem] text-lead leading-relaxed text-pretty text-ink-2">
                Free with no pricing tiers, no artificial scan caps, and full ownership of your data. Bring your own
                Gemini key and run your first scan in minutes.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
              <Link href="/sign-up" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
                Scan a resume <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/sign-in"
                className="cursor-pointer font-mono text-label text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-ink"
              >
                Sign in to an existing account
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-sunken/40">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-small leading-relaxed text-ink-2">
            Free, self-hosted resume studio and job search workbench. Single-stream document canvas with deterministic
            ATS scoring.
          </p>
          <p className="mt-4 flex items-center gap-2 font-mono text-[11px] text-ink-3">
            <KeyRound className="size-3.5 shrink-0 text-brass" aria-hidden="true" /> Powered by your private Gemini API key
          </p>
        </div>
        <nav aria-label="Product navigation">
          <h2 className="font-mono text-label font-semibold uppercase tracking-wider text-ink">Product</h2>
          <ul className="mt-3 space-y-2">
            {SECTION_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="cursor-pointer text-small text-ink-3 transition-colors hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account navigation">
          <h2 className="font-mono text-label font-semibold uppercase tracking-wider text-ink">Account</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href="/sign-up" className="cursor-pointer text-small text-ink-3 transition-colors hover:text-ink">
                Create account
              </Link>
            </li>
            <li>
              <Link href="/sign-in" className="cursor-pointer text-small text-ink-3 transition-colors hover:text-ink">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/scan" className="cursor-pointer text-small text-ink-3 transition-colors hover:text-ink">
                Scanner workbench
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-4 font-mono text-[11px] text-ink-3">
          <span>
            © <span className="tabular">{new Date().getFullYear()}</span> ResumeArchitect · MIT Licensed
          </span>
          <span>AES-256-GCM envelope encryption · Zero third-party telemetry</span>
        </Container>
      </div>
    </footer>
  );
}
