import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Mic, AlertTriangle, ShieldCheck } from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { KpiCard } from "@/components/common/KpiCard";
import { ChartCard } from "@/components/common/ChartCard";
import { PageSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { BrandTooltip } from "@/components/common/BrandTooltip";
import { DataTable } from "@/components/common/DataTable";
import { computeKpis, dailyRates, hasRecording } from "@/lib/metrics";

export const Route = createFileRoute("/compliance")({
  head: () => ({
    meta: [
      { title: "Compliance & Risk — Adani Airports" },
      {
        name: "description",
        content:
          "Call recording coverage and audit-readiness metrics for the Adani voicebot.",
      },
    ],
  }),
  component: CompliancePage,
});

function CompliancePage() {
  const { filteredSessions, loading, range } = useDashboard();

  const kpis = useMemo(() => computeKpis(filteredSessions), [filteredSessions]);
  const rates = useMemo(() => dailyRates(filteredSessions, range), [filteredSessions, range]);

  const recordedCount = useMemo(
    () => filteredSessions.filter(hasRecording).length,
    [filteredSessions],
  );

  const gaps = useMemo(
    () =>
      rates
        .filter((r) => r.total > 0 && r.recordingCoverage < 99)
        .map((r) => ({
          date: r.label,
          total: r.total,
          recorded: r.recorded,
          missing: r.missing,
          coverage: r.recordingCoverage,
        })),
    [rates],
  );

  if (loading) return <PageSkeleton />;
  const hasData = filteredSessions.length > 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <KpiCard
            icon={Mic}
            label="Recording Coverage"
            value={`${kpis.recordingCoverage.toFixed(1)}%`}
            hint={`${recordedCount.toLocaleString()} of ${kpis.totalCalls.toLocaleString()} calls have recordings`}
            tone="gold"
            size="lg"
          />
        </div>
        <KpiCard
          icon={ShieldCheck}
          label="Recorded Calls"
          value={recordedCount.toLocaleString()}
          hint="recording_url is non-empty"
          tone="success"
        />
        <KpiCard
          icon={AlertTriangle}
          label="Days With Gaps (<99%)"
          value={gaps.length.toString()}
          hint="Coverage below compliance threshold"
          tone="danger"
        />
      </section>

      <ChartCard
        title="Daily Recording Coverage"
        subtitle="Target ≥ 99% — bars below threshold flagged in red"
      >
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rates} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} interval="preserveStartEnd" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--adani-gray-mid)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[60, 100]}
                  unit="%"
                />
                <Tooltip content={<BrandTooltip />} />
                <ReferenceLine
                  y={99}
                  stroke="var(--adani-warning)"
                  strokeDasharray="4 4"
                  label={{
                    value: "99% target",
                    fill: "var(--adani-warning)",
                    fontSize: 10,
                    position: "right",
                  }}
                />
                <Bar dataKey="recordingCoverage" name="Coverage %" radius={[4, 4, 0, 0]}>
                  {rates.map((r, i) => (
                    <Cell
                      key={i}
                      fill={
                        r.recordingCoverage < 99
                          ? "var(--adani-danger)"
                          : "var(--adani-gold)"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title="Recording Gap Alerts"
        subtitle="Days where coverage fell below 99%"
        action={
          gaps.length > 0 && (
            <div className="inline-flex items-center gap-1 rounded-full bg-adani-danger/10 px-2.5 py-0.5 text-xs font-medium text-adani-danger">
              <AlertTriangle className="h-3 w-3" />
              {gaps.length} {gaps.length === 1 ? "alert" : "alerts"}
            </div>
          )
        }
      >
        {gaps.length === 0 ? (
          <div className="flex items-center gap-3 rounded-md border border-adani-success/30 bg-adani-success/5 px-4 py-3">
            <ShieldCheck className="h-5 w-5 text-adani-success" />
            <div>
              <div className="text-sm font-semibold text-adani-success">
                All days meet the 99% recording threshold
              </div>
              <div className="text-xs text-muted-foreground">
                No compliance gaps in the selected date range.
              </div>
            </div>
          </div>
        ) : (
          <DataTable
            rows={gaps}
            exportFilename="recording-gaps"
            columns={[
              { key: "date", header: "Date" },
              {
                key: "total",
                header: "Total Calls",
                align: "right",
                render: (r) => r.total.toLocaleString(),
              },
              {
                key: "recorded",
                header: "Recorded",
                align: "right",
                render: (r) => r.recorded.toLocaleString(),
              },
              {
                key: "missing",
                header: "Missing",
                align: "right",
                render: (r) => r.missing.toLocaleString(),
                className: () => "text-adani-danger",
              },
              {
                key: "coverage",
                header: "Coverage %",
                align: "right",
                render: (r) => `${r.coverage.toFixed(1)}%`,
                className: () => "text-adani-danger font-semibold",
              },
            ]}
          />
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          Recording URLs are stored in the <code className="font-mono text-adani-blue">recording_url</code> field.
          Null or empty values indicate the recording was not captured.
        </p>
      </ChartCard>
    </div>
  );
}
