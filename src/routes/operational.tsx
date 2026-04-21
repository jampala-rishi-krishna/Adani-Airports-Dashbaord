import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Sparkles, PhoneOff, PhoneForwarded, Timer, Phone } from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { KpiCard } from "@/components/common/KpiCard";
import { ChartCard } from "@/components/common/ChartCard";
import { PageSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { BrandTooltip } from "@/components/common/BrandTooltip";
import {
  avgDurationBy,
  computeKpis,
  dailyRates,
  isDeflected,
  isEscalated,
} from "@/lib/metrics";

export const Route = createFileRoute("/operational")({
  head: () => ({
    meta: [
      { title: "Operational Efficiency — Avio" },
      {
        name: "description",
        content:
          "Call deflection rate trends and contact center efficiency for the Adani voicebot.",
      },
    ],
  }),
  component: OperationalPage,
});

function OperationalPage() {
  const { filteredSessions, loading, range } = useDashboard();

  const kpis = useMemo(() => computeKpis(filteredSessions), [filteredSessions]);
  const rates = useMemo(() => dailyRates(filteredSessions, range), [filteredSessions, range]);

  const deflected = useMemo(
    () => filteredSessions.filter(isDeflected).length,
    [filteredSessions],
  );
  const escalated = useMemo(
    () => filteredSessions.filter(isEscalated).length,
    [filteredSessions],
  );
  const avgDeflectedDur = useMemo(
    () => avgDurationBy(filteredSessions, isDeflected),
    [filteredSessions],
  );
  const avgEscalatedDur = useMemo(
    () => avgDurationBy(filteredSessions, isEscalated),
    [filteredSessions],
  );

  if (loading) return <PageSkeleton />;
  const hasData = filteredSessions.length > 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <KpiCard
            icon={Sparkles}
            label="Call Deflection Rate"
            value={`${kpis.deflectionRate.toFixed(1)}%`}
            hint={`${deflected.toLocaleString()} calls fully deflected from human agents`}
            tone="blue"
            size="lg"
          />
        </div>
        <KpiCard
          icon={PhoneOff}
          label="Deflected Calls"
          value={deflected.toLocaleString()}
          hint="No agent_handover variable in session"
          tone="success"
        />
        <KpiCard
          icon={PhoneForwarded}
          label="Escalated Calls"
          value={escalated.toLocaleString()}
          hint="Transferred to live agent"
          tone="danger"
        />
      </section>

      <ChartCard title="Deflection Rate Trend" subtitle="% of sessions fully deflected (daily)">
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rates} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} interval="preserveStartEnd" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<BrandTooltip />} />
                <Line
                  type="monotone"
                  dataKey="deflection"
                  name="Deflection %"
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

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={Phone}
          label="Total Calls"
          value={kpis.totalCalls.toLocaleString()}
          tone="blue"
        />
        <KpiCard
          icon={Sparkles}
          label="Deflected Calls"
          value={deflected.toLocaleString()}
          tone="success"
        />
        <KpiCard
          icon={Timer}
          label="Avg Duration (deflected)"
          value={`${avgDeflectedDur.toFixed(1)}s`}
          tone="gold"
        />
        <KpiCard
          icon={Timer}
          label="Avg Duration (escalated)"
          value={`${avgEscalatedDur.toFixed(1)}s`}
          tone="danger"
        />
      </section>
    </div>
  );
}
