import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/** A titled region of the dashboard: hairline-bordered, one optional link to the full list. */
export function Panel({
  id,
  title,
  count,
  action,
  className,
  children,
}: {
  id: string;
  title: string;
  count?: number;
  action?: { href: string; label: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("surface-card flex min-w-0 flex-col overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <h2 id={id} className="flex items-center gap-2 text-body font-semibold text-ink">
          <span>{title}</span>
          {count !== undefined && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-line bg-sunken px-1.5 font-mono text-label font-medium text-ink-2 tabular">
              {count}
            </span>
          )}
        </h2>
        {action && (
          <Link href={action.href} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-mr-2")}>
            {action.label} <ArrowRight aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** What an empty region will hold, why it matters, and the one action that fills it. */
export function EmptyState({ title, children, actions }: { title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <div className="px-5 py-7">
      <p className="text-body font-semibold text-ink">{title}</p>
      <p className="mt-1.5 max-w-md text-small leading-relaxed text-ink-2">{children}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
}
