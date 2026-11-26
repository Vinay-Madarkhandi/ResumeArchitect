import Link from "next/link";
import { cn } from "@/lib/cn";

/** Wordmark: a brass composing-stick rule under a set "R". */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-6 shrink-0", className)} aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="6" fill="var(--raised)" stroke="var(--line-strong)" />
      <path
        d="M8 16.5V7.25h4.5a2.85 2.85 0 0 1 0 5.7H8m4.1 0L16 16.5"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6 19.25h12" stroke="var(--brass)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md text-ink transition-opacity duration-150 hover:opacity-90",
        className,
      )}
    >
      <LogoMark />
      <span className="hidden text-[15px] font-semibold tracking-[-0.015em] min-[420px]:inline">
        Resume<span className="font-normal text-ink-2">Architect</span>
      </span>
    </Link>
  );
}
