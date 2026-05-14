import { useLocation } from "@tanstack/react-router";
import { format } from "date-fns";
import { useDashboard } from "@/context/DashboardContext";

const TITLES: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Executive Overview",
    subtitle: "Key voicebot performance indicators across all airports",
  },
  "/traffic": {
    title: "Traffic & Channel Analytics",
    subtitle: "Call volume distribution by hour, day, geography & language",
  },
  "/containment": {
    title: "Bot Containment and Agent Handover",
    subtitle: "Automation success and human handover analytics",
  },
  "/operational": {
    title: "Operational Efficiency",
    subtitle: "Call deflection trends and contact center efficiency",
  },
  "/compliance": {
    title: "Compliance & Risk",
    subtitle: "Recording coverage and audit-ready quality metrics",
  },
};

export function Header() {
  const location = useLocation();
  const { lastUpdated } = useDashboard();
  const meta = TITLES[location.pathname] ?? TITLES["/"];

  return (
    <header className="sticky top-0 z-20 border-b-2 border-adani-blue bg-card">
      <div className="flex h-16 items-center justify-between px-6">
        <div>
          <h1 className="font-display text-lg font-bold tracking-tight text-adani-blue">
            {meta.title}
          </h1>
          <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
            Last Updated
          </div>
          <div className="font-mono text-xs text-adani-gray-dark">
            {lastUpdated ? format(lastUpdated, "d MMM yyyy, h:mm a") : "—"}
          </div>
        </div>
      </div>
    </header>
  );
}
