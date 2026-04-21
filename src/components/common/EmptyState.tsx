import { Plane } from "lucide-react";

export function EmptyState({ message }: { message?: string }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center text-center text-muted-foreground">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary mb-3">
        <Plane className="h-6 w-6 text-adani-blue" />
      </div>
      <p className="text-sm">{message ?? "No data for selected date range"}</p>
    </div>
  );
}
