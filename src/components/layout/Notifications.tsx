import { useDashboard } from "@/context/DashboardContext";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function ToastHost() {
  const { toast } = useDashboard();
  if (!toast) return null;
  const Icon = toast.tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2 fade-in">
      <div
        className={cn(
          "flex items-center gap-3 rounded-md border bg-card px-4 py-3 shadow-card-hover",
          toast.tone === "success"
            ? "border-adani-success/40"
            : "border-adani-danger/40",
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5",
            toast.tone === "success" ? "text-adani-success" : "text-adani-danger",
          )}
        />
        <span className="text-sm font-medium text-adani-gray-dark">{toast.message}</span>
      </div>
    </div>
  );
}

export function ErrorBanner() {
  const { error, refresh } = useDashboard();
  if (!error) return null;
  return (
    <div className="border-b border-adani-danger/30 bg-adani-danger/5 px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-adani-danger" />
          <span className="text-sm text-adani-danger font-medium">
            Unable to fetch data. The backend may be unavailable.
          </span>
        </div>
        <button
          onClick={refresh}
          className="rounded-md border border-adani-danger/40 px-3 py-1 text-xs font-medium text-adani-danger hover:bg-adani-danger/10"
        >
          Retry
        </button>
      </div>
    </div>
  );
}
