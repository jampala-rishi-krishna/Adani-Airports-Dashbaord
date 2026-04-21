import { cn } from "@/lib/utils";

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5 shadow-card", className)}>
      <div className="mb-4 h-4 w-1/3 rounded shimmer" />
      <div className="h-64 w-full rounded shimmer" />
    </div>
  );
}

export function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="h-10 w-10 rounded-lg shimmer" />
      <div className="mt-4 h-3 w-1/2 rounded shimmer" />
      <div className="mt-3 h-8 w-3/4 rounded shimmer" />
      <div className="mt-2 h-3 w-2/3 rounded shimmer" />
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <KpiSkeleton key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <ChartSkeleton className="lg:col-span-3" />
        <ChartSkeleton className="lg:col-span-2" />
      </div>
    </div>
  );
}
