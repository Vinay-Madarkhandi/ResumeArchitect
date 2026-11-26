import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-ground">
      <div
        aria-hidden="true"
        className="atelier-dots pointer-events-none fixed inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_28%,#000_25%,transparent_100%)]"
      />
      <header className="relative z-10 border-b border-line bg-ground/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-8">
          <Logo />
          <ThemeToggle />
        </div>
      </header>
      <main className="relative z-10 flex flex-1 flex-col items-center justify-start px-4 pb-16 pt-[6vh] sm:pt-[9vh]">
        <div className="surface-card relative w-full max-w-[26rem] overflow-hidden p-6 sm:p-8">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-brass" />
          {children}
        </div>
        <p className="mt-5 flex items-center gap-1.5 font-mono text-[11px] text-ink-3">
          <Lock className="size-3 shrink-0 text-brass" aria-hidden="true" />
          <span>Private workspace · Session cookie stays local</span>
        </p>
      </main>
    </div>
  );
}
