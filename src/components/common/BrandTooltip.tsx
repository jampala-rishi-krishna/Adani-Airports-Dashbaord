import type { TooltipProps } from "recharts";

export function BrandTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-md border-t-2 border-adani-blue bg-card px-3 py-2 shadow-card-hover">
      {label !== undefined && (
        <div className="mb-1 text-xs font-medium text-adani-gray-dark border-b border-border pb-1">
          {label}
        </div>
      )}
      <div className="space-y-0.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: p.color }}
            />
            <span className="text-muted-foreground">{p.name}:</span>
            <span className="font-mono font-medium text-adani-gray-dark">
              {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
