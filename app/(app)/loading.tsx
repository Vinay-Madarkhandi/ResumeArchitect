import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="surface-card overflow-hidden p-6">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {[0, 1].map((col) => (
          <div key={col} className="surface-card divide-y divide-line">
            <div className="px-5 py-3.5">
              <Skeleton className="h-4 w-32" />
            </div>
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-12" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
