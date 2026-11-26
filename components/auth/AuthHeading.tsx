import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 border-b border-line pb-5">
      <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">{title}</h1>
      {children && <p className="mt-2 text-body leading-relaxed text-ink-2">{children}</p>}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-md border border-danger/40 bg-del-soft px-3 py-2.5 text-small text-ink"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
