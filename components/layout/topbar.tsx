"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  HeartPulse,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { useAppData } from "@/lib/store";
import { getPageTitle } from "@/lib/navigation";
import { cn, formatRelativeTime, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownItem, DropdownPanel, useClickOutside } from "@/components/ui/dropdown";
import { Tooltip } from "@/components/ui/tooltip";

export function Topbar({
  onOpenMobile,
  onOpenSearch,
}: {
  onOpenMobile: () => void;
  onOpenSearch: () => void;
}) {
  const pathname = usePathname();
  const { title, section } = getPageTitle(pathname);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data, updateSettings, markNotificationRead, markAllNotificationsRead } = useAppData();
  const router = useRouter();

  const notificationsRef = useClickOutside<HTMLDivElement>(() => setNotificationsOpen(false), notificationsOpen);
  const profileRef = useClickOutside<HTMLDivElement>(() => setProfileOpen(false), profileOpen);

  const unreadCount = data.notifications.filter((n) => !n.read).length;
  const notifications = [...data.notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const isDark = data.settings.theme === "dark";
  const toggleTheme = () => updateSettings({ theme: isDark ? "light" : "dark" });

  const openNotification = (id: string, href?: string) => {
    markNotificationRead(id);
    setNotificationsOpen(false);
    if (href) router.push(href);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/60 bg-background/60 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobile}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="min-w-0">
          <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-accent/90 sm:block">
            {section ?? "Workspace"}
          </p>
          <h1 className="truncate font-display text-[19px] font-semibold leading-tight tracking-tight text-foreground">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Search */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 items-center gap-2 rounded-xl border border-border bg-surface-2/50 px-2.5 text-[13px] text-muted transition-colors hover:border-accent/40 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-60"
          aria-label="Open search"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden flex-1 text-left sm:inline">Search your workspace…</span>
          <kbd className="hidden rounded-md border border-border bg-surface px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted sm:inline">
            Ctrl K
          </kbd>
        </button>

        {/* Theme */}
        <Tooltip label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </Button>
        </Tooltip>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <Tooltip label="Notifications">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setNotificationsOpen((v) => !v);
                setProfileOpen(false);
              }}
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
              aria-expanded={notificationsOpen}
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 ? (
                <span
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)] ring-2 ring-background"
                  aria-hidden="true"
                />
              ) : null}
            </Button>
          </Tooltip>
          {notificationsOpen ? (
            <DropdownPanel className="w-[min(21rem,calc(100vw-2rem))]">
              <div className="flex items-center justify-between px-2.5 py-2">
                <p className="font-display text-sm font-semibold text-foreground">Notifications</p>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[12px] font-medium text-accent hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                ) : null}
              </div>
              <div className="max-h-80 overflow-y-auto rev-scroll">
                {notifications.length === 0 ? (
                  <p className="px-2.5 py-6 text-center text-[13px] text-muted">No notifications yet.</p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openNotification(n.id, n.href)}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-surface-2 cursor-pointer",
                        !n.read && "bg-accent-soft/50",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                          n.read ? "bg-border-strong" : "bg-accent shadow-[0_0_8px_var(--accent)]",
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-medium leading-snug text-foreground">{n.title}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-muted">{n.body}</span>
                        <span className="mt-1 block text-[11px] text-muted/80">{formatRelativeTime(n.createdAt)}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </DropdownPanel>
          ) : null}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotificationsOpen(false);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1 pr-1.5 transition-colors hover:bg-surface-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[linear-gradient(140deg,rgba(34,211,238,0.28),rgba(99,102,241,0.35))] text-[12px] font-semibold text-foreground ring-1 ring-inset ring-white/15">
              {initials(data.profile.name)}
            </span>
            <span className="hidden text-left md:block">
              <span className="block max-w-[120px] truncate text-[13px] font-medium leading-tight text-foreground">
                {data.profile.name}
              </span>
              <span className="block text-[11px] leading-tight text-muted">{data.profile.academicLevel}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-muted md:block" aria-hidden="true" />
          </button>
          {profileOpen ? (
            <DropdownPanel className="w-64">
              <div className="px-2.5 py-2">
                <p className="truncate text-sm font-medium text-foreground">{data.profile.name}</p>
                <p className="mt-0.5 truncate text-[12px] text-muted">
                  {data.profile.academicLevel} · {data.profile.school || "IB Diploma Programme"}
                </p>
                <p className="mt-0.5 text-[12px] text-muted">{data.profile.examSession} session</p>
              </div>
              <div className="my-1 h-px bg-border" />
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2"
              >
                <User className="h-4 w-4 text-muted" aria-hidden="true" />
                Profile and subjects
              </Link>
              <Link
                href="/settings#subjects"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2"
              >
                <Settings className="h-4 w-4 text-muted" aria-hidden="true" />
                Subject selection
              </Link>
              <Link
                href="/progress#reflection"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface-2"
              >
                <HeartPulse className="h-4 w-4 text-muted" aria-hidden="true" />
                Study reflection
              </Link>
              <div className="my-1 h-px bg-border" />
              <DropdownItem
                onClick={() => {
                  setProfileOpen(false);
                  router.push("/settings#data");
                }}
              >
                <span className="text-[12px] text-muted">Demo workspace · data is stored locally</span>
              </DropdownItem>
            </DropdownPanel>
          ) : null}
        </div>
      </div>
    </header>
  );
}
