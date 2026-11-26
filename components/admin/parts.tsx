import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { buttonVariants } from "@/components/ui/Button";
import type { queueHealth } from "@/lib/admin/queues";
import { queueStates } from "@/lib/admin/queues";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
});

export function dateTime(value: string | number | null | undefined) {
  return value == null ? "—" : dateFormat.format(new Date(value));
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-page font-semibold tracking-[-0.02em] text-ink">{title}</h1>
      {children && <p className="mt-1.5 text-body text-ink-2">{children}</p>}
    </header>
  );
}

export function Panel({ children, title, className }: { children: ReactNode; title?: string; className?: string }) {
  return (
    <section className={cn("surface-card min-w-0 p-5", className)}>
      {title && <h2 className="mb-3.5 text-lead font-semibold text-ink">{title}</h2>}
      {children}
    </section>
  );
}

export function Stat({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <div className="surface-card p-4 sm:p-5">
      <dt className="text-label font-medium uppercase tracking-[0.05em] text-ink-3">{label}</dt>
      <dd className="mt-2 font-mono text-page font-semibold text-ink tabular">{value}</dd>
      {detail && <dd className="mt-1 text-label text-ink-3 tabular">{detail}</dd>}
    </div>
  );
}

export function DataTable({ title, headers, children }: { title: string; headers: string[]; children: ReactNode }) {
  return (
    <div className="surface-card overflow-x-auto">
      <table className="w-full text-left text-body [&_td]:px-4 [&_td]:py-3 [&_td]:align-top">
        <caption className="sr-only">{title}</caption>
        <thead className="border-b border-line bg-sunken text-label font-medium uppercase tracking-[0.04em] text-ink-3">
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col" className="whitespace-nowrap px-4 py-2.5 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&_tr]:transition-colors [&_tr]:duration-150 [&_tr:hover]:bg-hover/60">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyRow({ columns, children }: { columns: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={columns} className="py-6 text-center text-small text-ink-3">
        {children}
      </td>
    </tr>
  );
}

export function Pager({
  path,
  page,
  hasNext,
  filters = {},
}: {
  path: string;
  page: number;
  hasNext: boolean;
  filters?: Record<string, string>;
}) {
  function href(next: number) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    params.set("page", String(next));
    return `${path}?${params}`;
  }

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-end gap-3">
      {page > 1 && (
        <Link className={buttonVariants({ variant: "secondary", size: "sm" })} href={href(page - 1)}>
          Previous
        </Link>
      )}
      <span className="text-small text-ink-2">
        Page <span className="font-mono font-medium text-ink tabular">{page}</span>
      </span>
      {hasNext && (
        <Link className={buttonVariants({ variant: "secondary", size: "sm" })} href={href(page + 1)}>
          Next
        </Link>
      )}
    </nav>
  );
}

export function QueueSummary({ queue }: { queue: Awaited<ReturnType<typeof queueHealth>> }) {
  const status = !queue.counts ? "Unavailable" : queue.paused ? "Paused" : queue.workers ? "Running" : "No workers";
  const tone = status === "Running" ? "add" : status === "Unavailable" ? "del" : "query";

  return (
    <Panel>
      <header className="mb-3.5 flex items-center justify-between gap-3">
        <h2 className="text-lead font-semibold capitalize text-ink">{queue.name}</h2>
        <Badge tone={tone}>{status}</Badge>
      </header>
      {queue.counts && (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(["workers", ...queueStates] as const).map((state) => (
            <div key={state} className="flex justify-between gap-2 border-t border-line pt-2.5">
              <dt className="text-small text-ink-2 capitalize">{state.replaceAll("-", " ")}</dt>
              <dd className="font-mono font-medium text-ink tabular">
                {state === "workers" ? queue.workers : queue.counts?.[state] ?? 0}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Panel>
  );
}
