import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  trend?: { value: number; positive: boolean };
  tone?: "blue" | "gold" | "success" | "danger";
  size?: "default" | "lg";
}

const TONE: Record<NonNullable<KpiCardProps["tone"]>, { bg: string; fg: string; value: string }> = {
  blue: {
    bg: "bg-adani-blue/10",
    fg: "text-adani-blue",
    value: "text-adani-blue",
  },
  gold: {
    bg: "bg-adani-gold/15",
    fg: "text-adani-gold",
    value: "text-adani-gold",
  },
  success: {
    bg: "bg-adani-success/10",
    fg: "text-adani-success",
    value: "text-adani-success",
  },
  danger: {
    bg: "bg-adani-danger/10",
    fg: "text-adani-danger",
    value: "text-adani-danger",
  },
};

export function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  trend,
  tone = "blue",
  size = "default",
}: KpiCardProps) {
  const t = TONE[tone];
  return (
    <div className="group rounded-xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", t.bg)}>
          <Icon className={cn("h-5 w-5", t.fg)} />
        </div>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              trend.positive
                ? "bg-adani-success/10 text-adani-success"
                : "bg-adani-danger/10 text-adani-danger",
            )}
          >
            {trend.positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {Math.abs(trend.value).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="mt-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
          {label}
        </div>
        <div
          className={cn(
            "mt-1 font-display font-bold tracking-tight",
            t.value,
            size === "lg" ? "text-4xl" : "text-3xl",
          )}
        >
          {value}
        </div>
        {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}
