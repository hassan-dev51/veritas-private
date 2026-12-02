import { Panel, Skeleton } from "@/components/admin/ui";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6" aria-busy="true">
      <Skeleton className="h-7 w-28" />
      <div className="space-y-3 rounded-xl border bg-card p-6">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {[2, 4].map((rows) => (
            <Panel key={rows}>
              <div className="border-b px-5 py-4">
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="divide-y">
                {Array.from({ length: rows }).map((_, index) => (
                  <div key={index} className="grid grid-cols-3 gap-4 px-5 py-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="col-span-2 h-4" />
                  </div>
                ))}
              </div>
            </Panel>
          ))}
        </div>
        <Panel>
          <div className="space-y-5 p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
