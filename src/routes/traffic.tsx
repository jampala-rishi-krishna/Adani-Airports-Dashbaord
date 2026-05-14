import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, MapPin, Languages } from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import { ChartCard } from "@/components/common/ChartCard";
import { PageSkeleton } from "@/components/common/Skeletons";
import { EmptyState } from "@/components/common/EmptyState";
import { BrandTooltip } from "@/components/common/BrandTooltip";
import { DataTable } from "@/components/common/DataTable";
import {
  callsByAirport,
  callsByDayOfWeek,
  callsByHour,
  callsByLanguage,
  peakInsight,
} from "@/lib/metrics";

export const Route = createFileRoute("/traffic")({
  head: () => ({
    meta: [
      { title: "Traffic & Channel Analytics — Adani Airports" },
      {
        name: "description",
        content:
          "Peak hour and day analysis, geographical call distribution, and language selection trends.",
      },
    ],
  }),
  component: TrafficPage,
});

function hourLabel(h: number): string {
  if (h === 0) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

function HourTooltip({ active, payload }: { active?: boolean; payload?: { value: number; payload: { hour: number } }[] }) {
  if (!active || !payload?.length) return null;
  const hour = payload[0].payload.hour;
  const rangeLabel = `${hourLabel(hour)} – ${hourLabel((hour + 1) % 24)}`;
  return (
    <div className="rounded-md border-t-2 border-adani-blue bg-card px-3 py-2 shadow-card-hover">
      <div className="mb-1 text-xs font-medium text-adani-gray-dark border-b border-border pb-1">
        {rangeLabel}
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className="h-2 w-2 rounded-full bg-adani-blue-mid" />
        <span className="text-muted-foreground">Calls:</span>
        <span className="font-mono font-medium text-adani-gray-dark">
          {payload[0].value.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

const LANG_COLORS = [
  "var(--adani-blue)",
  "var(--adani-gold)",
  "var(--adani-blue-mid)",
  "var(--adani-gold-light)",
  "var(--adani-gray-mid)",
];

function TrafficPage() {
  const { filteredSessions, loading } = useDashboard();

  const byHour = useMemo(() => callsByHour(filteredSessions), [filteredSessions]);
  const byDow = useMemo(() => callsByDayOfWeek(filteredSessions), [filteredSessions]);
  const byAirport = useMemo(() => callsByAirport(filteredSessions), [filteredSessions]);
  const byLang = useMemo(() => callsByLanguage(filteredSessions), [filteredSessions]);

  if (loading) return <PageSkeleton />;
  const hasData = filteredSessions.length > 0;

  const peakHour = peakInsight(byHour.map((b) => ({ label: b.label, calls: b.calls })));
  const peakDay = peakInsight(byDow);

  const maxHour = Math.max(...byHour.map((b) => b.calls));
  const maxDow = Math.max(...byDow.map((b) => b.calls));
  const maxAirport = Math.max(...byAirport.map((a) => a.calls), 1);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Call Volume by Hour of Day" subtitle="IST hours, 0–23">
          {!hasData ? (
            <EmptyState />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byHour} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={10} interval={2} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<HourTooltip />} />
                  <Bar dataKey="calls" name="Calls" radius={[4, 4, 0, 0]}>
                    {byHour.map((b, i) => (
                      <Cell
                        key={i}
                        fill={b.calls === maxHour ? "var(--adani-gold)" : "var(--adani-blue-mid)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Call Volume by Day of Week" subtitle="Mon–Sun (IST)">
          {!hasData ? (
            <EmptyState />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byDow} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="var(--adani-gray-light)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<BrandTooltip />} />
                  <Bar dataKey="calls" name="Calls" radius={[4, 4, 0, 0]}>
                    {byDow.map((b, i) => (
                      <Cell
                        key={i}
                        fill={b.calls === maxDow ? "var(--adani-gold)" : "var(--adani-blue-mid)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </section>

      {hasData && (
        <div className="rounded-xl border border-adani-blue/20 bg-adani-blue/[0.04] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-adani-blue text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-sm font-semibold text-adani-blue">
                Peak Insights
              </div>
              <div className="mt-1 text-sm text-adani-gray-dark">
                Busiest Hour:{" "}
                <span className="font-semibold">{peakHour.label}</span> ({peakHour.calls.toLocaleString()} calls) ·
                Busiest Day:{" "}
                <span className="font-semibold">{peakDay.label}</span> ({peakDay.calls.toLocaleString()} calls)
              </div>
            </div>
          </div>
        </div>
      )}

      <ChartCard
        title="Calls by Airport / Region"
        subtitle="Source: variables.@airport_selected"
        action={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-4 w-4" /> {byAirport.length} locations
          </div>
        }
      >
        {!hasData ? (
          <EmptyState />
        ) : (
          <>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={byAirport}
                  layout="vertical"
                  margin={{ top: 4, right: 60, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke="var(--adani-gray-light)" horizontal={false} />
                  <XAxis type="number" stroke="var(--adani-gray-mid)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="airport"
                    stroke="var(--adani-gray-dark)"
                    fontSize={12}
                    width={130}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<BrandTooltip />} />
                  <Bar dataKey="calls" name="Calls" radius={[0, 4, 4, 0]}>
                    {byAirport.map((a, i) => (
                      <Cell
                        key={i}
                        fill={
                          a.calls === maxAirport
                            ? "var(--adani-blue)"
                            : "var(--adani-blue-mid)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-5">
              <DataTable
                rows={byAirport}
                exportFilename="calls-by-airport"
                columns={[
                  { key: "airport", header: "Airport" },
                  {
                    key: "calls",
                    header: "Calls",
                    align: "right",
                    render: (r) => r.calls.toLocaleString(),
                  },
                  {
                    key: "pct",
                    header: "% of Total",
                    align: "right",
                    render: (r) => `${r.pct.toFixed(1)}%`,
                  },
                  {
                    key: "avgDuration",
                    header: "Avg Duration (s)",
                    align: "right",
                    render: (r) => r.avgDuration.toFixed(1),
                  },
                ]}
              />
            </div>
          </>
        )}
      </ChartCard>

      <ChartCard
        title="Language Selection Distribution"
        subtitle="Source: variables.@bot_language"
        action={
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Languages className="h-4 w-4" /> {byLang.length} languages
          </div>
        }
      >
        {!hasData ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
            <div className="relative h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byLang}
                    dataKey="calls"
                    nameKey="language"
                    innerRadius={70}
                    outerRadius={110}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {byLang.map((_, i) => (
                      <Cell key={i} fill={LANG_COLORS[i % LANG_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<BrandTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  Total Calls
                </div>
                <div className="font-display text-2xl font-bold text-adani-blue">
                  {filteredSessions.length.toLocaleString()}
                </div>
              </div>
            </div>
            <DataTable
              rows={byLang}
              exportFilename="calls-by-language"
              pageSize={6}
              columns={[
                {
                  key: "language",
                  header: "Language",
                  render: (r, ) => (
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{
                          background:
                            LANG_COLORS[byLang.findIndex((x) => x.language === r.language) % LANG_COLORS.length],
                        }}
                      />
                      {r.language}
                    </div>
                  ),
                },
                {
                  key: "calls",
                  header: "Calls",
                  align: "right",
                  render: (r) => r.calls.toLocaleString(),
                },
                {
                  key: "pct",
                  header: "% Share",
                  align: "right",
                  render: (r) => `${r.pct.toFixed(1)}%`,
                },
              ]}
            />
          </div>
        )}
      </ChartCard>
    </div>
  );
}
