import type { Session } from "./types";
import { format, startOfDay, eachDayOfInterval } from "date-fns";

export const isEscalated = (s: Session) => s.agent_handover === true;

export const isContained = (s: Session) =>
  s.airport !== "Not Specified" && !s.agent_handover;

export const isDisconnected = (s: Session) =>
  s.airport === "Not Specified" && !s.agent_handover;

export const isDeflected = (s: Session) =>
  !("@agent_handover" in (s.variables || {}));

const MISC_OTHERS = (s: Session) => {
  const c = s.variables?.["@category_intent"]?.toLowerCase();
  const sc = s.variables?.["@subcategory_intent"]?.toLowerCase();
  return c === "miscellaneous" && sc === "others";
};

export const isIntentNotRecognized = (s: Session) =>
  isEscalated(s) && MISC_OTHERS(s);

export const isCustomerRequested = (s: Session) =>
  isEscalated(s) && !MISC_OTHERS(s);

export const hasRecording = (s: Session) =>
  !!s.recording_url && s.recording_url.trim() !== "";

export interface OverviewKpis {
  totalCalls: number;
  handledCalls: number;
  disconnected: number;
  contained: number;
  escalated: number;
  containmentRate: number;
  escalationRate: number;
  disconnectedRate: number;
  recordingCoverage: number;
  deflectionRate: number;
  avgTurns: number;
}

export function computeKpis(sessions: Session[]): OverviewKpis {
  const totalCalls = sessions.filter((s) => s.id || s.dlr_id).length;

  if (totalCalls === 0) {
    return {
      totalCalls: 0,
      handledCalls: 0,
      disconnected: 0,
      contained: 0,
      escalated: 0,
      containmentRate: 0,
      escalationRate: 0,
      disconnectedRate: 0,
      recordingCoverage: 0,
      deflectionRate: 0,
      avgTurns: 0,
    };
  }

  const disconnected = sessions.filter(isDisconnected).length;
  const handledCalls = totalCalls - disconnected;
  const contained = sessions.filter(isContained).length;
  const escalated = sessions.filter(isEscalated).length;
  const recordingCalls = sessions.filter((s) => s.recording_url).length;
  const deflectedCalls = sessions.filter(isDeflected).length;

  const turnsTotal = sessions.reduce(
    (acc, s) => acc + (s.transcript?.messages?.length || 0),
    0,
  );

  return {
    totalCalls,
    handledCalls,
    disconnected,
    contained,
    escalated,
    containmentRate: handledCalls > 0 ? (contained / handledCalls) * 100 : 0,
    escalationRate: handledCalls > 0 ? (escalated / handledCalls) * 100 : 0,
    disconnectedRate: (disconnected / totalCalls) * 100,
    recordingCoverage: (recordingCalls / totalCalls) * 100,
    deflectionRate: (deflectedCalls / totalCalls) * 100,
    avgTurns: turnsTotal / totalCalls,
  };
}

// Hour of day (IST). Sessions are UTC ISO; add 5h30m offset.
function istHour(iso: string): number {
  const d = new Date(iso);
  const ist = new Date(d.getTime() + (5 * 60 + 30) * 60 * 1000);
  return ist.getUTCHours();
}

function istDow(iso: string): number {
  const d = new Date(iso);
  const ist = new Date(d.getTime() + (5 * 60 + 30) * 60 * 1000);
  return (ist.getUTCDay() + 6) % 7; // 0=Mon
}

export function callsByHour(sessions: Session[]) {
  const buckets = Array.from({ length: 24 }, (_, h) => ({
    hour: h,
    label:
      h === 0
        ? "12 AM"
        : h < 12
          ? `${h} AM`
          : h === 12
            ? "12 PM"
            : `${h - 12} PM`,
    calls: 0,
  }));
  sessions.forEach((s) => {
    buckets[istHour(s.created_at)].calls++;
  });
  return buckets;
}

const DOW_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function callsByDayOfWeek(sessions: Session[]) {
  const buckets = DOW_LABELS.map((label) => ({ label, calls: 0 }));
  sessions.forEach((s) => {
    buckets[istDow(s.created_at)].calls++;
  });
  return buckets;
}

export function callsByAirport(sessions: Session[]) {
  const map: Record<string, { calls: number; durationSum: number }> = {};
  sessions.forEach((s) => {
    const airport = s.airport || "Not Captured";
    if (!map[airport]) map[airport] = { calls: 0, durationSum: 0 };
    map[airport].calls++;
    map[airport].durationSum += s.call_duration || 0;
  });
  const total = sessions.length || 1;
  return Object.entries(map)
    .map(([airport, v]) => ({
      airport,
      calls: v.calls,
      pct: (v.calls / total) * 100,
      avgDuration: v.calls ? v.durationSum / v.calls : 0,
    }))
    .sort((a, b) => b.calls - a.calls);
}

export function callsByLanguage(sessions: Session[]) {
  const map: Record<string, number> = {};
  sessions.forEach((s) => {
    const label = s.language || "Not Selected";
    map[label] = (map[label] || 0) + 1;
  });
  const total = sessions.length || 1;
  return Object.entries(map)
    .map(([language, calls]) => ({
      language,
      calls,
      pct: (calls / total) * 100,
    }))
    .sort((a, b) => b.calls - a.calls);
}

export interface DailyPoint {
  date: string;
  label: string;
  total: number;
  contained: number;
  escalated: number;
  disconnected: number;
  deflected: number;
  recorded: number;
  intentNotRecognized: number;
  customerRequested: number;
}

export function dailySeries(
  sessions: Session[],
  range?: { from: Date; to: Date },
): DailyPoint[] {
  const map: Record<string, DailyPoint> = {};

  const ensure = (key: string, dt: Date) => {
    if (!map[key]) {
      map[key] = {
        date: key,
        label: format(dt, "d MMM"),
        total: 0,
        contained: 0,
        escalated: 0,
        disconnected: 0,
        deflected: 0,
        recorded: 0,
        intentNotRecognized: 0,
        customerRequested: 0,
      };
    }
    return map[key];
  };

  if (range) {
    eachDayOfInterval({ start: startOfDay(range.from), end: startOfDay(range.to) }).forEach(
      (d) => {
        ensure(format(d, "yyyy-MM-dd"), d);
      },
    );
  }

  sessions.forEach((s) => {
    const d = new Date(s.created_at);
    const key = format(d, "yyyy-MM-dd");
    const p = ensure(key, d);
    p.total++;
    if (isContained(s)) p.contained++;
    if (isEscalated(s)) p.escalated++;
    if (isDisconnected(s)) p.disconnected++;
    if (isDeflected(s)) p.deflected++;
    if (hasRecording(s)) p.recorded++;
    if (isIntentNotRecognized(s)) p.intentNotRecognized++;
    if (isCustomerRequested(s)) p.customerRequested++;
  });

  return Object.values(map).sort((a, b) => a.date.localeCompare(b.date));
}

export function turnDistribution(sessions: Session[]) {
  const buckets = [
    { label: "1–2", min: 1, max: 2, calls: 0 },
    { label: "3–4", min: 3, max: 4, calls: 0 },
    { label: "5–6", min: 5, max: 6, calls: 0 },
    { label: "7–10", min: 7, max: 10, calls: 0 },
    { label: "11+", min: 11, max: Infinity, calls: 0 },
  ];
  sessions.forEach((s) => {
    const t = s.transcript?.messages?.length || 0;
    const b = buckets.find((b) => t >= b.min && t <= b.max);
    if (b) b.calls++;
  });
  return buckets;
}

export function medianTurns(sessions: Session[]): number {
  if (!sessions.length) return 0;
  const arr = sessions
    .map((s) => s.transcript?.messages?.length || 0)
    .sort((a, b) => a - b);
  const mid = Math.floor(arr.length / 2);
  return arr.length % 2 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
}

export function avgDurationBy(sessions: Session[], pred: (s: Session) => boolean) {
  const filtered = sessions.filter(pred);
  if (!filtered.length) return 0;
  return filtered.reduce((a, s) => a + (s.call_duration || 0), 0) / filtered.length;
}

export function peakInsight(buckets: { label: string; calls: number }[]) {
  if (!buckets.length) return { label: "—", calls: 0 };
  return buckets.reduce((m, b) => (b.calls > m.calls ? b : m), buckets[0]);
}

export function escalationReasonOverTime(sessions: Session[], range?: { from: Date; to: Date }) {
  const daily = dailySeries(sessions, range);
  return daily.map((d) => ({
    label: d.label,
    intentNotRecognized: d.intentNotRecognized,
    customerRequested: d.customerRequested,
    unknown: Math.max(0, d.escalated - d.intentNotRecognized - d.customerRequested),
  }));
}

export function dailyRates(sessions: Session[], range?: { from: Date; to: Date }) {
  const daily = dailySeries(sessions, range);
  return daily.map((d) => {
    const handled = d.total - d.disconnected;
    return {
      label: d.label,
      containment: handled > 0 ? (d.contained / handled) * 100 : 0,
      escalation: handled > 0 ? (d.escalated / handled) * 100 : 0,
      disconnected: d.total > 0 ? (d.disconnected / d.total) * 100 : 0,
      deflection: d.total ? (d.deflected / d.total) * 100 : 0,
      recordingCoverage: d.total ? (d.recorded / d.total) * 100 : 0,
      total: d.total,
      recorded: d.recorded,
      missing: d.total - d.recorded,
    };
  });
}
