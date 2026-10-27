import { Link, useLocation } from "wouter";
import {
  BarChart3,
  ChevronLeft,
  LogOut,
  ChevronRight,
  FileText,
  Home,
  Lightbulb,
  MessageSquare,
  Settings,
  UserPlus,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout, useMe } from "@/lib/api";

export const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/leads", label: "Leads", icon: Users },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/generate-prospects", label: "Generate Prospects", icon: UserPlus },
  { href: "/talking-points", label: "Talking Points", icon: MessageSquare },
  { href: "/materials", label: "Materials", icon: FileText },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

const isActive = (href, loc) => (href === "/" ? loc === "/" : loc === href || loc.startsWith(href + "/"));

export function Sidebar({ collapsed, onToggle }) {
  const [location, navigate] = useLocation();
  const { data: me } = useMe();
  const signOut = async () => {
    await logout();
    navigate("/login");
  };
  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-[93px] items-center gap-3 border-b border-slate-200", collapsed ? "justify-center px-0" : "px-6")}>
        <img src="/logo.svg" alt="" className="h-8 w-8 shrink-0" />
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-lg font-bold leading-6 text-slate-900">Vodafone</div>
            <div className="text-xs leading-4 text-slate-500">SME Sales Assistant</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 pt-4">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(href, location);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              data-testid={`nav-${label.toLowerCase().replace(/ /g, "-")}`}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg text-sm font-medium transition-colors",
                collapsed ? "justify-center px-0" : "px-4",
                active
                  ? "border-r-[3px] border-[#E60000] bg-red-50 text-[#E60000]"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Signed-in user — click to open My Profile */}
      <div className={cn("flex h-[69px] items-center border-t border-slate-200", collapsed ? "justify-center" : "pl-4 pr-2")}>
        <Link
          href="/profile"
          title="My Profile"
          data-testid="sidebar-profile"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 rounded-lg py-1.5 transition-colors hover:bg-slate-50",
            collapsed ? "justify-center" : "pr-2",
            location === "/profile" && "bg-red-50",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E60000] text-sm font-medium text-white">
            {me?.initials ?? ""}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-medium leading-5 text-slate-900">{me?.fullName}</div>
              <div className="truncate text-xs leading-4 text-slate-500">{me?.role}</div>
            </div>
          )}
        </Link>
        {!collapsed && (
          <button
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-[#E60000]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        )}
      </div>
      <button
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="flex h-[53px] items-center justify-center border-t border-slate-200 text-slate-700 hover:bg-slate-50"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
