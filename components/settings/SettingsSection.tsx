import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Consistent two-column settings row: descriptive rail on the left,
 * machined control surface on the right.
 */
export function SettingsSection({
  id,
  title,
  description,
  badge,
  meta,
  className,
  children,
}: {
  id: string;
  title: string;
  description: string;
  badge?: ReactNode;
  meta?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(
        "scroll-mt-20 grid gap-4 border-t border-line py-8 md:grid-cols-[16.5rem_minmax(0,1fr)] md:gap-10",
        className,
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id={`${id}-heading`} className="text-lead font-semibold text-ink">
            {title}
          </h2>
          {badge}
        </div>
        <p className="mt-1.5 text-small leading-relaxed text-ink-2">{description}</p>
        {meta && <div className="mt-2.5 text-label text-ink-3">{meta}</div>}
      </div>
      <div className="min-w-0 max-w-2xl">{children}</div>
    </section>
  );
}
