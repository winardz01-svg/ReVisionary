"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandMenu } from "./command-menu";
import { WorkspaceAmbient } from "@/components/visuals/ambient";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useAppData } from "@/lib/store";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = "revisionary:sidebar-collapsed";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { hydrated } = useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sidebarReady, setSidebarReady] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      // ignore
    }
    setSidebarReady(true);
  }, []);

  useEffect(() => {
    if (!sidebarReady) return;
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed, sidebarReady]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="rev-ambient relative min-h-screen">
      <WorkspaceAmbient />
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div
        className={cn(
          "relative z-10 flex min-h-screen flex-col transition-[padding] duration-300 ease-out",
          collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]",
        )}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {hydrated ? (
            <div key={pathname} className="animate-fade-up">
              {children}
            </div>
          ) : (
            <PageSkeleton />
          )}
        </main>
        <footer className="border-t border-border/60 px-4 py-4 text-center text-[12px] leading-relaxed text-muted sm:px-6 lg:px-8">
          Revisionary · Demo workspace. Demo content is original and is not official IB material.
        </footer>
      </div>
      <CommandMenu open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
