import { useState } from "react";
import { format } from "date-fns";
import { Calendar, RefreshCw, ChevronDown, Download } from "lucide-react";
import { useDashboard, type DateRangePreset } from "@/context/DashboardContext";
import { exportFullSessionsCsv } from "@/lib/exportCsvFull";
import { cn } from "@/lib/utils";

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
  { value: "60", label: "Last 60 Days" },
];

export function Toolbar() {
  const { filteredSessions, range, preset, setRange, setPreset, refresh, refreshing } = useDashboard();
  const [open, setOpen] = useState(false);

  const handleDateChange = (which: "from" | "to", value: string) => {
    if (!value) return;
    const d = new Date(value);
    if (which === "from") {
      d.setHours(0, 0, 0, 0);
      setRange({ from: d, to: range.to });
    } else {
      d.setHours(23, 59, 59, 999);
      setRange({ from: range.from, to: d });
    }
  };

  const presetLabel =
    preset === "custom"
      ? "Custom"
      : (PRESETS.find((p) => p.value === preset)?.label ?? "Custom");

  return (
    <div className="border-b border-border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setOpen((o) => !o)}
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-adani-gray-dark hover:border-adani-blue-mid transition-colors"
            >
              <Calendar className="h-4 w-4 text-adani-blue" />
              {presetLabel}
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
            {open && (
              <div
                className="absolute z-30 mt-2 w-48 rounded-md border border-border bg-card shadow-card-hover"
                onMouseLeave={() => setOpen(false)}
              >
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => {
                      setPreset(p.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "block w-full px-3 py-2 text-left text-sm hover:bg-secondary",
                      preset === p.value && "bg-secondary text-adani-blue font-medium",
                    )}
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setPreset("custom");
                    setOpen(false);
                  }}
                  className={cn(
                    "block w-full px-3 py-2 text-left text-sm hover:bg-secondary",
                    preset === "custom" && "bg-secondary text-adani-blue font-medium",
                  )}
                >
                  Custom
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              From
            </label>
            <input
              type="date"
              value={format(range.from, "yyyy-MM-dd")}
              onChange={(e) => handleDateChange("from", e.target.value)}
              className="bg-transparent text-sm font-mono text-adani-gray-dark outline-none"
            />
          </div>
          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              To
            </label>
            <input
              type="date"
              value={format(range.to, "yyyy-MM-dd")}
              onChange={(e) => handleDateChange("to", e.target.value)}
              className="bg-transparent text-sm font-mono text-adani-gray-dark outline-none"
            />
          </div>

          <div className="hidden md:block text-xs text-muted-foreground font-mono">
            {format(range.from, "d MMM yyyy")} – {format(range.to, "d MMM yyyy")}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => exportFullSessionsCsv(filteredSessions, range.from, range.to)}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-adani-gray-dark hover:border-adani-blue-mid transition-colors shadow-sm"
          >
            <Download className="h-4 w-4 text-adani-blue" />
            Download Full Data
          </button>

          <button
            onClick={refresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-md bg-adani-blue px-4 py-2 text-sm font-medium text-white hover:bg-adani-blue-mid disabled:opacity-70 transition-colors shadow-card"
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Fetching…" : "Refresh Data"}
          </button>
        </div>
      </div>
    </div>
  );
}
