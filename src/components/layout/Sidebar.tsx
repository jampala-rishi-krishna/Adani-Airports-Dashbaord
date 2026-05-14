import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  PhoneCall,
  Bot,
  Settings2,
  ShieldCheck,
  Plane,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/traffic", label: "Traffic & Channel", icon: PhoneCall },
  { to: "/containment", label: "Bot Containment", icon: Bot },
  { to: "/operational", label: "Operational Efficiency", icon: Settings2 },
  { to: "/compliance", label: "Compliance & Risk", icon: ShieldCheck },
] as const;

export function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex h-screen flex-col bg-sidebar text-sidebar-foreground transition-all duration-200 sticky top-0 z-30",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-adani-gold text-adani-blue-dark">
          <Plane className="h-5 w-5" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="font-display font-bold text-lg leading-tight tracking-tight">
              Adani Airports
            </div>
            <div className="text-[10px] uppercase tracking-widest text-adani-gold-light/90 font-medium">
              Voicebot Analytics
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active =
            to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                "hover:bg-sidebar-accent",
                active
                  ? "bg-sidebar-accent text-white"
                  : "text-sidebar-foreground/80",
              )}
              title={collapsed ? label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-adani-gold" />
              )}
              <Icon
                className={cn("h-5 w-5 shrink-0", active && "text-adani-gold-light")}
              />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-sidebar-border">
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white transition"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
