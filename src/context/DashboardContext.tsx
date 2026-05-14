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
import { format } from "date-fns";
import type { Session } from "@/lib/types";
import { ADANI_CONFIG } from "@/lib/config";
import { loadAndCache, getCachedSessions, getCacheStatus } from "@/lib/adaniClient";

export type DateRangePreset = "7" | "30" | "60" | "custom";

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
  const days = preset === "7" ? 7 : preset === "30" ? 30 : preset === "60" ? 60 : 7;
  from.setDate(from.getDate() - (days - 1));
  from.setHours(0, 0, 0, 0);
  return { from, to };
}

/**
 * Strategy: Fetch ALL sessions for the full 90-day window once on mount
 * (and on manual refresh). Date range changes only filter client-side —
 * no re-fetching. Auto-refresh runs every AUTO_REFRESH_MS ms.
 */
export function DashboardProvider({ children }: { children: ReactNode }) {
  const [allSessions, setAllSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preset, setPresetState] = useState<DateRangePreset>("7");
  const [range, setRangeState] = useState<DateRange>(() => makeRange("7"));
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: ToastState["tone"]) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    const t: ToastState = { id: Date.now(), message, tone };
    setToast(t);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  /**
   * Always fetch the full 90-day window directly from the Adani API.
   * The browser calls the API directly — no backend proxy needed.
   */
  const loadData = useCallback(
    async (isRefresh = false): Promise<void> => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const token = localStorage.getItem("token") ?? null;

      const windowTo = new Date();
      windowTo.setHours(23, 59, 59, 999);
      const windowFrom = new Date(windowTo);
      windowFrom.setDate(windowFrom.getDate() - 89); // 90 days inclusive
      windowFrom.setHours(0, 0, 0, 0);
      const fromStr = format(windowFrom, "yyyy-MM-dd");
      const toStr = format(windowTo, "yyyy-MM-dd");

      try {
        const { sessionCount } = await loadAndCache(token, fromStr, toStr);
        setAllSessions(getCachedSessions());
        setLastUpdated(getCacheStatus().lastUpdated);
        if (isRefresh) {
          showToast(`✅ Data refreshed — ${sessionCount} sessions loaded`, "success");
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Unknown error";
        setError(errorMsg);
        showToast(
          isRefresh
            ? `⚠️ Failed to refresh data: ${errorMsg}`
            : `⚠️ Unable to fetch data: ${errorMsg}`,
          "error",
        );
        console.error("Data loading error:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast],
  );

  // Fetch once on mount, then auto-refresh on schedule
  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => loadData(true), ADANI_CONFIG.AUTO_REFRESH_MS);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setPreset = useCallback((p: DateRangePreset) => {
    setPresetState(p);
    if (p !== "custom") setRangeState(makeRange(p));
  }, []);

  const setRange = useCallback((r: DateRange) => {
    setRangeState(r);
    setPresetState("custom");
  }, []);

  /**
   * Client-side filter — narrows the 90-day allSessions set to the
   * date range the user has selected in the UI toolbar.
   */
  const filteredSessions = useMemo(() => {
    const fromMs = range.from.getTime();
    const toMs = range.to.getTime();
    return allSessions.filter((s) => {
      if (!s.created_at) return false;
      const t = new Date(s.created_at).getTime();
      if (isNaN(t)) return false;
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
