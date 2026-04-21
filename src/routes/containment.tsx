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
  AlertCircle,
  HelpCircle,
  UserCheck,
  ServerCrash,
  Brain,
  MessagesSquare,
} from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { ChartCard } from "@/components/common/ChartCard";
import { PageSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { BrandTooltip } from "@/components/common/BrandTooltip";
import {
  computeKpis,
  dailyRates,
  escalationReasonOverTime,
  isCustomerRequested,
  isEscalated,
  isIntentNotRecognized,
  medianTurns,
  turnDistribution,
} from "@/lib/metrics";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/containment")({
  head: () => ({
    meta: [
      { title: "Bot Containment & Escalation — Avio" },
      {
        name: "description",
        content:
          "Containment vs escalation rates, escalation reasons, and conversation turn count distribution.",
      },
    ],
  }),
  component: ContainmentPage,
});

function Gauge({
  value,
  color,
  label,
}: {
  value: number;
  color: string;
  label: string;
}) {
  const data = [
    { name: "v", value: Math.max(0, Math.min(100, value)) },
    { name: "rest", value: 100 - Math.max(0, Math.min(100, value)) },
  ];
  return (
    <div className="relative h-44">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            startAngle={180}
            endAngle={0}
            innerRadius="70%"
            outerRadius="100%"
            stroke="none"
          >
            <Cell fill={color} />
            <Cell fill="var(--adani-gray-light)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end pb-4">
        <div className="font-display text-4xl font-bold tracking-tight" style={{ color }}>
          {value.toFixed(1)}%
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function ReasonTile({
  icon: Icon,
  title,
  count,
  pct,
  note,
  tone,
}: {
  icon: typeof AlertCircle;
  title: string;
  count: number;
  pct: number;
  note?: string;
  tone: "blue" | "gold" | "danger" | "warning";
}) {
  const palette = {
    blue: "bg-adani-blue/10 text-adani-blue",
    gold: "bg-adani-gold/15 text-adani-gold",
    danger: "bg-adani-danger/10 text-adani-danger",
    warning: "bg-adani-warning/15 text-adani-warning",
  } as const;
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-start gap-3">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-md", palette[tone])}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-sm font-semibold text-adani-gray-dark">{title}</div>
      </div>
      <div className="mt-3 font-display text-2xl font-bold text-adani-gray-dark">
        {count.toLocaleString()} <span className="text-sm font-medium text-muted-foreground">calls</span>
      </div>
      <div className="text-xs text-muted-foreground">
        {pct.toFixed(1)}% of escalations
      </div>
      {note && (
        <div className="mt-2 text-[11px] italic text-muted-foreground border-t border-border pt-2">
          {note}
        </div>
      )}
    </div>
  );
}

function ContainmentPage() {
  const { filteredSessions, loading, range } = useDashboard();

  const kpis = useMemo(() => computeKpis(filteredSessions), [filteredSessions]);
  const rates = useMemo(() => dailyRates(filteredSessions, range), [filteredSessions, range]);
  const reasons = useMemo(
    () => escalationReasonOverTime(filteredSessions, range),
    [filteredSessions, range],
  );
  const intentCount = useMemo(
    () => filteredSessions.filter(isIntentNotRecognized).length,
    [filteredSessions],
  );
  const customerCount = useMemo(
    () => filteredSessions.filter(isCustomerRequested).length,
    [filteredSessions],
  );
  const escalatedCount = useMemo(
    () => filteredSessions.filter(isEscalated).length,
    [filteredSessions],
  );
  const turns = useMemo(() => turnDistribution(filteredSessions), [filteredSessions]);
  const median = useMemo(() => medianTurns(filteredSessions), [filteredSessions]);

  if (loading) return <PageSkeleton />;
  const hasData = filteredSessions.length > 0;

  const safePct = (n: number) =>
    escalatedCount ? (n / escalatedCount) * 100 : 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Containment Rate" subtitle="Calls handled by bot (handover ≠ True)">
          <Gauge
            value={kpis.containmentRate}
            color="var(--adani-success)"
            label={`${(kpis.totalCalls - escalatedCount).toLocaleString()} calls handled without human transfer`}
          />
        </ChartCard>
        <ChartCard title="Escalation Rate" subtitle="Calls transferred to human agent">
          <Gauge
            value={kpis.escalationRate}
            color="var(--adani-danger)"
            label={`${escalatedCount.toLocaleString()} calls transferred to human agent`}
          />
        </ChartCard>
      </section>

      <ChartCard title="Containment vs Escalation Trend" subtitle="Daily %">
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rates} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} interval="preserveStartEnd" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                <Tooltip content={<BrandTooltip />} />
                <Line type="monotone" dataKey="containment" name="Containment %" stroke="var(--adani-success)" strokeWidth={2.25} dot={false} />
                <Line type="monotone" dataKey="escalation" name="Escalation %" stroke="var(--adani-danger)" strokeWidth={2.25} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <section>
        <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-adani-gray-dark">
          <Brain className="h-4 w-4 text-adani-blue" /> Escalation Reason Analysis
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ReasonTile
            icon={HelpCircle}
            title="Intent Not Recognized"
            count={intentCount}
            pct={safePct(intentCount)}
            tone="blue"
          />
          <ReasonTile
            icon={UserCheck}
            title="Customer Requested Agent"
            count={customerCount}
            pct={safePct(customerCount)}
            tone="gold"
          />
          <ReasonTile
            icon={ServerCrash}
            title="System Failure"
            count={intentCount}
            pct={safePct(intentCount)}
            note="Mapped to Intent Not Recognized in current API."
            tone="warning"
          />
          <ReasonTile
            icon={AlertCircle}
            title="Complex Query"
            count={intentCount}
            pct={safePct(intentCount)}
            note="Mapped to Intent Not Recognized in current API."
            tone="danger"
          />
        </div>
      </section>

      <ChartCard title="Escalation Reasons Over Time" subtitle="Daily breakdown">
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reasons} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} interval="preserveStartEnd" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<BrandTooltip />} />
                <Bar dataKey="intentNotRecognized" name="Intent Not Recognized" stackId="a" fill="var(--adani-blue)" />
                <Bar dataKey="customerRequested" name="Customer Requested" stackId="a" fill="var(--adani-gold)" />
                <Bar dataKey="unknown" name="Unknown" stackId="a" fill="var(--adani-gray-mid)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ChartCard title="Conversation Turn Count" subtitle="Bot ↔ user exchanges per session">
          <div className="flex h-44 flex-col justify-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-adani-blue/10 text-adani-blue">
                <MessagesSquare className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Average per Conversation
                </div>
                <div className="font-display text-3xl font-bold text-adani-blue">
                  {kpis.avgTurns.toFixed(1)}{" "}
                  <span className="text-base font-medium text-muted-foreground">turns</span>
                </div>
              </div>
            </div>
            <div className="mt-3 text-sm text-muted-foreground">
              Median: <span className="font-mono text-adani-gray-dark">{median.toFixed(0)} turns</span>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Distribution of Turn Counts"
          subtitle="How many exchanges sessions take"
          className="lg:col-span-2"
        >
          {!hasData ? (
            <EmptyState />
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={turns} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<BrandTooltip />} />
                  <Bar dataKey="calls" name="Calls" fill="var(--adani-blue-mid)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </section>
    </div>
  );
}
