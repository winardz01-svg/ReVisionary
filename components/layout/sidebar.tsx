"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, Target } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { useAppData } from "@/lib/store";
import { getTodayCompletedMinutes } from "@/lib/analytics";
import { cn, formatMinutes, initials } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/progress";
import { Tooltip } from "@/components/ui/tooltip";
import { Logo, LogoMark } from "@/components/ui/logo";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-[#020617]/75 backdrop-blur-sm animate-fade-in" onClick={onCloseMobile} aria-hidden="true" />
          <aside className="rev-glass absolute inset-y-0 left-0 flex w-[280px] max-w-[86vw] flex-col rounded-r-2xl animate-slide-in-right">
            <SidebarContent collapsed={false} onToggleCollapse={onCloseMobile} onNavigate={onCloseMobile} isMobile />
          </aside>
        </div>
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border/70 bg-surface/55 backdrop-blur-2xl transition-[width] duration-300 ease-out lg:flex",
          collapsed ? "w-[76px]" : "w-[260px]",
        )}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-accent/10 to-transparent"
          aria-hidden="true"
        />
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </aside>
    </>
  );
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobile = false,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const { data } = useAppData();
  const todayMinutes = getTodayCompletedMinutes(data);
  const goal = data.settings.dailyGoalMins;
  const goalPct = goal > 0 ? Math.min(100, Math.round((todayMinutes / goal) * 100)) : 0;

  const workspace = NAV_ITEMS.filter((i) => i.section === "workspace");
  const account = NAV_ITEMS.filter((i) => i.section === "account");

  const renderLink = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
    const link = (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        aria-label={collapsed ? item.label : undefined}
        className={cn(
          "relative flex items-center gap-2.5 rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          collapsed ? "h-10 w-10 justify-center" : "px-3 py-2.5",
          active
            ? "bg-accent-soft font-medium text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_28%,transparent),0_0_26px_-12px_var(--accent)]"
            : "text-muted hover:bg-surface-2/80 hover:text-foreground",
        )}
      >
        {active ? (
          <span
            className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-accent shadow-[0_0_10px_var(--accent)]"
            aria-hidden="true"
          />
        ) : null}
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        {!collapsed ? <span className="truncate">{item.label}</span> : null}
      </Link>
    );
    if (collapsed) {
      return (
        <Tooltip key={item.href} label={item.label} side="right">
          {link}
        </Tooltip>
      );
    }
    return link;
  };

  return (
    <div className="relative flex h-full flex-col">
      {/* Brand */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-border/60",
          collapsed ? "flex-col justify-center gap-1 px-2" : "justify-between px-4",
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Revisionary dashboard"
        >
          {collapsed ? <LogoMark /> : <Logo subtitle="IB workspace" />}
        </Link>
        {!collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isMobile ? "Close navigation" : "Collapse sidebar"}
            title={isMobile ? "Close navigation" : "Collapse sidebar"}
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        ) : (
          <Tooltip label="Expand sidebar" side="right">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </Tooltip>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto rev-scroll px-3 py-4" aria-label="Main navigation">
        <div className={cn("flex flex-col gap-1", collapsed && "items-center")}>
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/80">Workspace</p>
          ) : null}
          {workspace.map(renderLink)}
        </div>
        <div className={cn("flex flex-col gap-1", collapsed && "items-center")}>
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/80">Account</p>
          ) : null}
          {account.map(renderLink)}
        </div>
      </nav>

      {/* Footer: daily goal + profile */}
      <div className={cn("shrink-0 border-t border-border/60 p-3", collapsed && "flex flex-col items-center gap-2")}>
        {collapsed ? (
          <Tooltip label={`Today's goal: ${formatMinutes(todayMinutes)} of ${formatMinutes(goal)}`} side="right">
            <Link
              href="/progress"
              onClick={onNavigate}
              aria-label="Today's study goal"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <Target className="h-[18px] w-[18px]" />
            </Link>
          </Tooltip>
        ) : (
          <div className="rounded-xl border border-border/80 bg-surface-2/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-foreground">
                <Target className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Today&apos;s goal
              </span>
              <span className="text-[12px] font-medium tabular-nums text-muted">
                {formatMinutes(todayMinutes)} / {formatMinutes(goal)}
              </span>
            </div>
            <ProgressBar value={goalPct} size="sm" className="mt-2.5" label="Daily study goal progress" />
            <p className="mt-2 text-[11px] text-muted">
              {goalPct >= 100 ? "Goal reached. Good work." : `${goalPct}% of your daily study goal.`}
            </p>
          </div>
        )}

        {!collapsed ? (
          <div className="mt-3 flex items-center gap-2.5 px-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(140deg,rgba(34,211,238,0.28),rgba(99,102,241,0.35))] text-[12px] font-semibold text-foreground ring-1 ring-inset ring-white/15">
              {initials(data.profile.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-foreground">{data.profile.name}</p>
              <p className="truncate text-[11px] text-muted">
                {data.profile.academicLevel} · Demo workspace
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
