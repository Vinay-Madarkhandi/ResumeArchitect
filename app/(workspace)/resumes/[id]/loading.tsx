import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="flex min-h-dvh flex-col bg-ground" aria-busy="true">
      <p role="status" className="sr-only">Loading resume</p>
      <div className="border-b border-line bg-panel">
        <div className="mx-auto flex h-24 max-w-[1200px] flex-wrap items-center gap-3 px-3 sm:px-5 lg:h-14">
          <Skeleton className="size-9 rounded-md" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="ml-auto h-9 w-24" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-[1200px] flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="atelier-dots min-w-0 bg-sunken px-3 py-4 sm:px-6">
          <Skeleton className="mx-auto mb-4 h-11 max-w-[794px] rounded-lg" />
          <div aria-hidden className="mx-auto h-[70vh] max-w-[794px] rounded-sm bg-paper shadow-paper" />
        </div>
        <div className="border-t border-line bg-panel p-4 lg:border-l lg:border-t-0">
          <Skeleton className="mb-4 h-20 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </main>
  );
}
