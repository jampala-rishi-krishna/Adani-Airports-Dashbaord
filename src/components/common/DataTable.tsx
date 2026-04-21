import { useState } from "react";
import { Download, ChevronLeft, ChevronRight } from "lucide-react";
import { exportToCsv } from "@/lib/exportCsv";
import { cn } from "@/lib/utils";

export interface DataColumn<T> {
  key: keyof T;
  header: string;
  align?: "left" | "right" | "center";
  render?: (row: T) => React.ReactNode;
  className?: (row: T) => string | undefined;
}

interface DataTableProps<T extends Record<string, unknown>> {
  rows: T[];
  columns: DataColumn<T>[];
  pageSize?: number;
  exportFilename?: string;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  rows,
  columns,
  pageSize = 10,
  exportFilename,
  emptyMessage = "No data",
}: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const slice = rows.slice(safePage * pageSize, (safePage + 1) * pageSize);

  return (
    <div>
      {exportFilename && (
        <div className="mb-3 flex justify-end">
          <button
            onClick={() =>
              exportToCsv(
                exportFilename,
                rows,
                columns.map((c) => ({ key: c.key, header: c.header })),
              )
            }
            disabled={!rows.length}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-adani-blue hover:bg-secondary disabled:opacity-50 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      )}
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-adani-blue text-white">
              {columns.map((c) => (
                <th
                  key={String(c.key)}
                  className={cn(
                    "px-4 py-2.5 text-xs font-display font-semibold uppercase tracking-wider",
                    c.align === "right"
                      ? "text-right"
                      : c.align === "center"
                        ? "text-center"
                        : "text-left",
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!slice.length && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
            {slice.map((row, i) => (
              <tr
                key={i}
                className={cn(
                  "border-t border-border transition-colors hover:bg-[oklch(0.96_0.02_260)]",
                  i % 2 === 1 && "bg-secondary/40",
                )}
              >
                {columns.map((c) => (
                  <td
                    key={String(c.key)}
                    className={cn(
                      "px-4 py-2.5 text-adani-gray-dark",
                      c.align === "right"
                        ? "text-right font-mono"
                        : c.align === "center"
                          ? "text-center"
                          : "text-left",
                      c.className?.(row),
                    )}
                  >
                    {c.render ? c.render(row) : (row[c.key] as React.ReactNode)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing {safePage * pageSize + 1}–
            {Math.min(rows.length, (safePage + 1) * pageSize)} of {rows.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="rounded-md border border-border p-1 hover:bg-secondary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono">
              {safePage + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              className="rounded-md border border-border p-1 hover:bg-secondary disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
