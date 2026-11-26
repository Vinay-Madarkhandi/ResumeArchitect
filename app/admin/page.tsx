import Link from "next/link";
import { DataTable, EmptyRow, PageTitle, Panel, QueueSummary, Stat } from "@/components/admin/parts";
import { buttonVariants } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/admin/authorization";
import { percentage } from "@/lib/admin/metrics";
import { overview } from "@/lib/admin/queries";
import { queueHealth, queueNames } from "@/lib/admin/queues";

function ActivityChart({ label, points }: { label: string; points: { day: string; count: number }[] }) {
  const peak = Math.max(1, ...points.map(({ count }) => count));
  const total = points.reduce((sum, { count }) => sum + count, 0);
  return (
    <Panel title={label}>
      <p className="mb-3.5 text-small text-ink-2">
        <span className="font-mono font-medium text-ink tabular">{total}</span> in 30 days
      </p>
      <figure aria-label={`${label} per day, UTC`}>
        <div className="grid h-24 grid-cols-[repeat(30,minmax(0,1fr))] items-end gap-1 border-b border-line-strong pb-px" aria-hidden="true">
          {points.map(({ day, count }) => (
            <span
              key={day}
              title={`${day}: ${count}`}
              className={count ? "block rounded-t-sm bg-brass/85 transition-colors hover:bg-brass" : "block bg-line-strong"}
              style={{ height: count ? `${Math.max(6, (100 * count) / peak)}%` : "2px" }}
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-label text-ink-3 tabular" aria-hidden="true">
          <span>{points[0].day}</span>
          <span>{points.at(-1)?.day}</span>
        </div>
        <details className="mt-2.5 text-small text-ink-2">
          <summary className="cursor-pointer select-none text-label font-medium text-ink-3 hover:text-ink">Daily counts</summary>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 rounded-md border border-line bg-sunken p-2.5">
            {points.map(({ day, count }) => (
              <div key={day} className="flex justify-between gap-2">
                <dt className="font-mono text-label text-ink-3 tabular">{day}</dt>
                <dd className="font-mono text-label text-ink tabular">{count}</dd>
              </div>
            ))}
          </dl>
        </details>
      </figure>
    </Panel>
  );
}

export default async function AdminOverview() {
  await requireAdmin();
  const [metrics, queues] = await Promise.all([overview(), Promise.all(queueNames.map(queueHealth))]);
  const calls = metrics.calls.reduce((sum, day) => sum + day.count, 0);
  const failures = metrics.failures.reduce((sum, row) => sum + row.count, 0);

  return (
    <>
      <PageTitle title="Overview">Platform activity over the last 30 days, including today. Dates and times are UTC.</PageTitle>
      <dl className="mb-6 grid gap-3.5 sm:grid-cols-3">
        <Stat label="Total users" value={metrics.users.total} />
        <Stat
          label="Verified share"
          value={percentage(metrics.users.verified, metrics.users.total)}
          detail={`${metrics.users.verified} verified users`}
        />
        <Stat label="AI error rate" value={percentage(failures, calls)} detail={`${failures} failures of ${calls} calls`} />
      </dl>
      <section aria-label="Daily activity" className="mb-7 grid gap-4 sm:grid-cols-2">
        <ActivityChart label="New users" points={metrics.signups} />
        <ActivityChart label="Scans" points={metrics.scans} />
        <ActivityChart label="Tailorings" points={metrics.tailorings} />
        <ActivityChart label="AI calls" points={metrics.calls} />
      </section>
      <section className="mb-7">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-title font-semibold tracking-[-0.015em] text-ink">AI errors by code</h2>
          <Link href="/admin/ai-calls" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            Recent failures
          </Link>
        </div>
        <DataTable title="AI errors by code" headers={["Code", "Failures", "Share of all calls"]}>
          {metrics.failures.length === 0 && <EmptyRow columns={3}>No AI failures in this period.</EmptyRow>}
          {metrics.failures.map(({ code, count }) => (
            <tr key={code ?? ""}>
              <td className="font-mono text-small text-ink">{code ?? "Unknown"}</td>
              <td className="font-mono tabular">{count}</td>
              <td className="font-mono tabular">{percentage(count, calls)}</td>
            </tr>
          ))}
        </DataTable>
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-title font-semibold tracking-[-0.015em] text-ink">Queue health</h2>
          <Link href="/admin/queues" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            Manage queues
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {queues.map((queue) => (
            <QueueSummary key={queue.name} queue={queue} />
          ))}
        </div>
      </section>
    </>
  );
}
