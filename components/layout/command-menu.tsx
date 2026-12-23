"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Brain,
  CalendarDays,
  FileText,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  Network,
  Play,
  Scale,
  Search,
  SquarePen,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { useAppData } from "@/lib/store";
import { PRACTICE_QUESTIONS } from "@/lib/data/questions";
import { SUBJECTS, getSubject, getTopic, getTopicsBySubject } from "@/lib/data/subjects";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  href: string;
  icon: LucideIcon;
}

const GROUP_ORDER = ["Pages", "Learning tools", "Subject practice", "Topics", "Demo questions", "Saved content"];

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { data } = useAppData();

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  const allItems = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [];

    const pageIcons: Record<string, LucideIcon> = {
      "/dashboard": LayoutDashboard,
      "/learn": BookOpen,
      "/practice": SquarePen,
      "/plan": CalendarDays,
      "/progress": ChartColumnIcon,
      "/settings": Play,
    };
    for (const nav of NAV_ITEMS) {
      items.push({
        id: `page-${nav.href}`,
        group: "Pages",
        title: nav.label,
        subtitle: nav.description,
        href: nav.href,
        icon: pageIcons[nav.href] ?? BookOpen,
      });
    }

    const tools: { title: string; href: string; icon: LucideIcon; subtitle: string }[] = [
      { title: "AI Tutor", href: "/learn?tool=tutor", icon: GraduationCap, subtitle: "Ask a subject-specific tutor" },
      { title: "Summarizer", href: "/learn?tool=summarizer", icon: FileText, subtitle: "Turn notes into revision summaries" },
      { title: "Quiz generator", href: "/learn?tool=quiz", icon: ListChecks, subtitle: "Generate and take a quiz" },
      { title: "Analogies", href: "/learn?tool=analogies", icon: Brain, subtitle: "Explain concepts with simple comparisons" },
      { title: "Mind maps", href: "/learn?tool=mindmap", icon: Network, subtitle: "Visual topic maps" },
      { title: "Knowledge gap diagnosis", href: "/learn?tool=diagnosis", icon: ListChecks, subtitle: "Find topics to revise" },
      { title: "Council view", href: "/learn?tool=council", icon: Scale, subtitle: "Multiple perspectives on a question" },
      { title: "Study reflection", href: "/progress#reflection", icon: HeartPulse, subtitle: "Optional check-in on workload and priorities" },
    ];
    for (const tool of tools) {
      items.push({
        id: `tool-${tool.href}`,
        group: "Learning tools",
        title: tool.title,
        subtitle: tool.subtitle,
        href: tool.href,
        icon: tool.icon,
      });
    }

    const selected = new Set(data.profile.subjects.map((s) => s.subjectId));
    const subjectList = SUBJECTS.filter((s) => selected.has(s.id));
    for (const subject of subjectList) {
      items.push({
        id: `subject-${subject.id}`,
        group: "Subject practice",
        title: subject.name,
        subtitle: "Open practice questions",
        href: `/practice?subject=${subject.id}`,
        icon: SquarePen,
      });
      for (const topic of getTopicsBySubject(subject.id)) {
        items.push({
          id: `topic-${topic.id}`,
          group: "Topics",
          title: topic.code ? `${topic.code} · ${topic.title}` : topic.title,
          subtitle: `Learn · ${subject.name}`,
          href: `/learn?tool=tutor&subject=${subject.id}&topic=${topic.id}`,
          icon: BookOpen,
        });
      }
    }

    for (const question of PRACTICE_QUESTIONS) {
      const subject = getSubject(question.subjectId);
      items.push({
        id: `question-${question.id}`,
        group: "Demo questions",
        title: question.prompt,
        subtitle: `${subject?.shortName ?? "Question"} · ${question.subtopic} · ${question.marks} marks`,
        href: `/practice/${question.id}`,
        icon: SquarePen,
      });
    }

    for (const map of data.mindmaps) {
      items.push({
        id: `map-${map.id}`,
        group: "Saved content",
        title: map.title,
        subtitle: "Saved mind map",
        href: `/learn?tool=mindmap&map=${map.id}`,
        icon: Network,
      });
    }
    for (const material of data.materials.slice(0, 6)) {
      items.push({
        id: `material-${material.id}`,
        group: "Saved content",
        title: material.title,
        subtitle: "Saved material · Summarizer",
        href: "/learn?tool=summarizer",
        icon: FileText,
      });
    }

    return items;
  }, [data.mindmaps, data.materials, data.profile.subjects]);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return allItems
        .filter((item) => ["Pages", "Learning tools", "Subject practice"].includes(item.group))
        .slice(0, 14);
    }
    const tokens = trimmed.split(/\s+/);
    return allItems
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle ?? ""} ${item.group}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      })
      .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group))
      .slice(0, 24);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const go = (item: CommandItem) => {
    onClose();
    router.push(item.href);
  };

  if (!open) return null;

  const grouped: { group: string; items: { item: CommandItem; index: number }[] }[] = [];
  filtered.forEach((item, index) => {
    const last = grouped[grouped.length - 1];
    if (last && last.group === item.group) last.items.push({ item, index });
    else grouped.push({ group: item.group, items: [{ item, index }] });
  });

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center p-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="fixed inset-0 bg-black/45 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-surface rev-shadow-lg animate-scale-in">
        <div className="flex items-center gap-2.5 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                const item = filtered[activeIndex];
                if (item) go(item);
              }
            }}
            placeholder="Search pages, tools, subjects, topics and demo questions…"
            aria-label="Search"
            className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted/70"
          />
          <kbd className="hidden shrink-0 rounded border border-border bg-surface-2 px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted sm:inline">
            Esc
          </kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto rev-scroll p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center text-[13px] text-muted">
              No results for “{query}”. Try a subject, topic or tool name.
            </p>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} className="mb-1.5 last:mb-0">
                <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  {group}
                </p>
                {items.map(({ item, index }) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(item)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                        index === activeIndex ? "bg-accent-soft" : "hover:bg-surface-2",
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", index === activeIndex ? "text-accent" : "text-muted")} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[13px] font-medium", index === activeIndex ? "text-accent" : "text-foreground")}>
                          {item.title}
                        </span>
                        {item.subtitle ? (
                          <span className="mt-0.5 block truncate text-[12px] text-muted">{item.subtitle}</span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex items-center gap-3 border-t border-border px-4 py-2 text-[11px] text-muted">
          <span>↑ ↓ to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">Demo questions only</span>
        </div>
      </div>
    </div>
  );
}

// Lucide icon alias kept local to avoid an extra import name clash.
import { ChartColumn as ChartColumnIcon } from "lucide-react";
