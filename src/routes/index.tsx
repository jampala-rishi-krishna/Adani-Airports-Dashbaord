import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  PhoneCall,
  ShieldCheck,
  Users,
  Mic,
} from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { KpiCard } from "@/components/common/KpiCard";
import { ChartCard } from "@/components/common/ChartCard";
import { PageSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { BrandTooltip } from "@/components/common/BrandTooltip";
import {
  callsByLanguage,
  computeKpis,
  dailySeries,
} from "@/lib/metrics";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — Avio Analytics" },
      {
        name: "description",
        content: "Executive summary of Avio voicebot KPIs across the Adani airport network.",
      },
    ],
  }),
  component: OverviewPage,
});

const PIE_COLORS = [
  "var(--adani-blue)",
  "var(--adani-gold)",
  "var(--adani-blue-mid)",
  "var(--adani-gold-light)",
  "var(--adani-gray-mid)",
];

function OverviewPage() {
  const { filteredSessions, loading, range } = useDashboard();

  const kpis = useMemo(() => computeKpis(filteredSessions), [filteredSessions]);
  const daily = useMemo(
    () => dailySeries(filteredSessions, range),
    [filteredSessions, range],
  );
  const langs = useMemo(() => callsByLanguage(filteredSessions), [filteredSessions]);

  if (loading) return <PageSkeleton />;

  const hasData = filteredSessions.length > 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={PhoneCall}
          label="Total Calls"
          value={kpis.totalCalls.toLocaleString()}
          hint={`${range.from.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })} – ${range.to.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`}
          tone="blue"
          trend={{ value: 2.3, positive: true }}
        />
        <KpiCard
          icon={ShieldCheck}
          label="Containment Rate"
          value={`${kpis.containmentRate.toFixed(1)}%`}
          hint="Calls handled without human transfer"
          tone="success"
          trend={{ value: 1.8, positive: true }}
        />
        <KpiCard
          icon={Users}
          label="Escalation Rate"
          value={`${kpis.escalationRate.toFixed(1)}%`}
          hint="Calls transferred to human agent"
          tone="danger"
          trend={{ value: 0.6, positive: false }}
        />
        <KpiCard
          icon={Mic}
          label="Recording Coverage"
          value={`${kpis.recordingCoverage.toFixed(1)}%`}
          hint="Sessions with recording captured"
          tone="gold"
          trend={{ value: 0.4, positive: true }}
        />
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <ChartCard
          title="Call Volume Over Time"
          subtitle="Daily total sessions"
          className="lg:col-span-3"
        >
          {!hasData ? (
            <EmptyState />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={daily} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
                  <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="var(--adani-gray-mid)"
                    fontSize={11}
                    interval="preserveStartEnd"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--adani-gray-mid)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<BrandTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Calls"
                    stroke="var(--adani-blue)"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "var(--adani-gold)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Language Distribution"
          subtitle="Bot interaction language"
          className="lg:col-span-2"
        >
          {!hasData ? (
            <EmptyState />
          ) : (
            <div className="flex h-72 items-center">
              <div className="relative h-full w-1/2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={langs}
                      dataKey="calls"
                      nameKey="language"
                      innerRadius={55}
                      outerRadius={85}
                      stroke="var(--card)"
                      strokeWidth={2}
                    >
                      {langs.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<BrandTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Total
                  </div>
                  <div className="font-display text-lg font-bold text-adani-blue">
                    {kpis.totalCalls.toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="w-1/2 space-y-2 pl-3">
                {langs.slice(0, 5).map((l, i) => (
                  <div key={l.language} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                      />
                      <span className="text-adani-gray-dark font-medium">{l.language}</span>
                    </div>
                    <span className="font-mono text-muted-foreground">
                      {l.pct.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </section>

      <ChartCard title="Daily Containment Snapshot" subtitle="Contained vs Escalated">
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
                <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<BrandTooltip />} />
                <Bar dataKey="contained" name="Contained" stackId="a" fill="var(--adani-success)" />
                <Bar dataKey="escalated" name="Escalated" stackId="a" fill="var(--adani-danger)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
