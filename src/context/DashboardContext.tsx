import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { generateMockSessions } from "@/lib/mockSessions";
import type { Session } from "@/lib/types";

export type DateRangePreset = "7" | "30" | "90" | "custom";

interface DateRange {
  from: Date;
  to: Date;
}

interface ToastState {
  id: number;
  message: string;
  tone: "success" | "error";
}

interface DashboardContextValue {
  allSessions: Session[];
  filteredSessions: Session[];
  range: DateRange;
  preset: DateRangePreset;
  setRange: (r: DateRange) => void;
  setPreset: (p: DateRangePreset) => void;
  loading: boolean;
  refreshing: boolean;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
  error: string | null;
  toast: ToastState | null;
  dismissToast: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

function makeRange(preset: DateRangePreset): DateRange {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date(to);
  const days = preset === "7" ? 7 : preset === "30" ? 30 : 90;
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);
  return { from, to };
}

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [allSessions, setAllSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPresetState] = useState<DateRangePreset>("90");
  const [range, setRangeState] = useState<DateRange>(() => makeRange("90"));
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: ToastState["tone"]) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const t: ToastState = { id: Date.now(), message, tone };
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        // Simulate network latency
        await new Promise((r) => setTimeout(r, isRefresh ? 900 : 600));
        const data = generateMockSessions(2200, 90);
        setAllSessions(data);
        setLastUpdated(new Date());
        if (isRefresh) {
          showToast(
            `Data refreshed at ${new Date().toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
            })}`,
            "success",
          );
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
        showToast("Unable to fetch data.", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast],
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const setPreset = useCallback((p: DateRangePreset) => {
    setPresetState(p);
    if (p !== "custom") setRangeState(makeRange(p));
  }, []);

  const setRange = useCallback((r: DateRange) => {
    setRangeState(r);
    setPresetState("custom");
  }, []);

  const filteredSessions = useMemo(() => {
    const fromMs = range.from.getTime();
    const toMs = range.to.getTime();
    return allSessions.filter((s) => {
      const t = new Date(s.created_at).getTime();
      return t >= fromMs && t <= toMs;
    });
  }, [allSessions, range]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      allSessions,
      filteredSessions,
      range,
      preset,
      setRange,
      setPreset,
      loading,
      refreshing,
      lastUpdated,
      refresh: () => loadData(true),
      error,
      toast,
      dismissToast: () => setToast(null),
    }),
    [
      allSessions,
      filteredSessions,
      range,
      preset,
      setRange,
      setPreset,
      loading,
      refreshing,
      lastUpdated,
      loadData,
      error,
      toast,
    ],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used inside DashboardProvider");
  return ctx;
}
