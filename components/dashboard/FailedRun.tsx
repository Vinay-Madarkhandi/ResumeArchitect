import Link from "next/link";
import { CircleAlert, RefreshCw } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";

export function FailedRun({ id, message }: { id: string; message: string | null }) {
  return (
    <div role="status" className="surface-card flex flex-wrap items-center gap-3 border-danger/35 bg-del-soft/30 px-5 py-3.5 text-body">
      <CircleAlert className="size-4 shrink-0 text-danger" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-ink-2">
        Your last tailoring run didn&rsquo;t finish{message ? `: ${message}` : "."}
      </p>
      <Link href={`/new?retry=${id}`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
        <RefreshCw aria-hidden="true" /> Retry
      </Link>
    </div>
  );
}
