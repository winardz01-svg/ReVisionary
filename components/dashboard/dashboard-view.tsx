"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  ListChecks,
  MessageSquare,
  Network,
  Play,
  Sparkles,
  SquarePen,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useAppData } from "@/lib/store";
import {
  getContinueItems,
  getOverallMastery,
  getPracticeStats,
  getSubjectMastery,
  getTasksCompletedToday,
  getTasksDueToday,
  getTopImprovements,
  getTodayCompletedMinutes,
  getTodaySessions,
  getUpcomingTasks,
  getWeakTopics,
} from "@/lib/analytics";
import { getSubject, getSubjectName, getTopicsBySubject } from "@/lib/data/subjects";
import {
  cn,
  formatDateLong,
  formatMinutes,
  formatRelativeDay,
  formatRelativeTime,
  parseISODate,
  todayISO,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress";
import { MasteryRing } from "@/components/progress/charts";

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-500",
  low: "bg-border-strong",
};

const CONTINUE_ICON: Record<string, LucideIcon> = {
  conversation: MessageSquare,
  mindmap: Network,
  practice: SquarePen,
  quiz: ListChecks,
  topic: BookOpen,
};

function examDaysLeft(session: string): number | null {
  const parts = session.trim().split(/\s+/);
  const month = parts[0] === "November" ? 10 : parts[0] === "May" ? 4 : null;
  const year = Number(parts[1]);
  if (month === null || !Number.isFinite(year)) return null;
  const examDate = new Date(year, month, 1);
  const days = Math.ceil((examDate.getTime() - parseISODate(todayISO()).getTime()) / 86400000);
  return days >= 0 ? days : null;
}

function levelSummary(subjects: { level: string }[]): string {
  const hl = subjects.filter((s) => s.level === "HL").length;
  const sl = subjects.filter((s) => s.level === "SL").length;
  const core = subjects.filter((s) => s.level === "Core").length;
  const parts = [`${hl} HL`, `${sl} SL`];
  if (core > 0) parts.push(`${core} Core`);
  return parts.join(" · ");
}

export function DashboardView() {
  const { data, toggleTask } = useAppData();
  const { profile } = data;
  const today = todayISO();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = profile.name.trim().split(/\s+/)[0] || "Student";

  const todaySessions = getTodaySessions(data);
  const plannedSessions = todaySessions.filter((s) => !s.completed);
  const completedSessions = todaySessions.filter((s) => s.completed);
  const upcoming = getUpcomingTasks(data, 4);
  const tasksDueToday = getTasksDueToday(data);
  const tasksDoneToday = getTasksCompletedToday(data);
  const overdueCount = data.tasks.filter((t) => !t.completed && t.deadline < today).length;

  const overallMastery = getOverallMastery(data);
  const weakTopics = getWeakTopics(data, 50).slice(0, 3);
  const improvements = getTopImprovements(data, 3);
  const practiceStats = getPracticeStats(data);
  const continueItems = getContinueItems(data, 4);
  const todayMinutes = getTodayCompletedMinutes(data);
  const goal = data.settings.dailyGoalMins;
  const goalPct = goal > 0 ? Math.min(100, Math.round((todayMinutes / goal) * 100)) : 0;
  const daysLeft = examDaysLeft(profile.examSession);
  const selectedSubjects = profile.subjects.flatMap((s) => {
    const subject = getSubject(s.subjectId);
    return subject ? [{ ...s, subject }] : [];
  });
  const subjectCount = new Set(data.progress.map((p) => p.topicId)).size;
  const completedTaskCount = data.tasks.filter((t) => t.completed).length;

  const nextSession = plannedSessions[0];
  const nextTask = upcoming[0];
  const nextWeak = weakTopics[0];

  const quickActions: { href: string; label: string; description: string; icon: LucideIcon }[] = [
    {
      href: "/learn?tool=tutor",
      label: "AI tutor",
      description: "Ask a question",
      icon: Sparkles,
    },
    {
      href: "/learn?tool=summarizer",
      label: "Summary",
      description: "Notes to revision",
      icon: FileText,
    },
    {
      href: "/learn?tool=mindmap",
      label: "Mind map",
      description: "Organise visually",
      icon: Network,
    },
    {
      href: "/practice",
      label: "Practice",
      description: "IB-style question",
      icon: SquarePen,
    },
    {
      href: "/practice?view=library",
      label: "Question bank",
      description: "Browse the library",
      icon: BookOpen,
    },
    {
      href: "/plan?new=1",
      label: "New task",
      description: "Add to planner",
      icon: CalendarDays,
    },
  ];

  const statTiles: {
    label: string;
    value: string;
    hint: string;
    icon: LucideIcon;
    bar?: number;
  }[] = [
    {
      label: "Overall mastery",
      value: overallMastery !== null ? `${overallMastery}%` : "—",
      hint: `${selectedSubjects.length} ${selectedSubjects.length === 1 ? "subject" : "subjects"} selected`,
      icon: Target,
      bar: overallMastery ?? 0,
    },
    {
      label: "Practice accuracy",
      value: practiceStats.accuracy !== null ? `${practiceStats.accuracy}%` : "—",
      hint: practiceStats.accuracy !== null ? "From completed questions" : "Answer a question to start",
      icon: TrendingUp,
      bar: practiceStats.accuracy ?? 0,
    },
    {
      label: "Studied today",
      value: formatMinutes(todayMinutes),
      hint: `Goal ${formatMinutes(goal)} · ${goalPct}%`,
      icon: Clock,
      bar: goalPct,
    },
    {
      label: "Tasks completed",
      value: String(completedTaskCount),
      hint: `${tasksDoneToday} completed today`,
      icon: CheckCircle2,
      bar: data.tasks.length > 0 ? Math.round((completedTaskCount / data.tasks.length) * 100) : 0,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome + next activity */}
      <section className="rev-card relative overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] rev-grid-bg opacity-60 [mask-image:linear-gradient(to_left,black,transparent)] lg:block"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-iris/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 -bottom-32 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">Demo workspace</Badge>
              <span className="text-[12px] font-medium text-muted">{formatDateLong(today)}</span>
            </div>
            <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.02em] text-foreground sm:text-[34px]">
              {greeting}, {firstName}.
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
              <span>
                {profile.academicLevel} · {profile.examSession} session
              </span>
              {daysLeft !== null ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-accent">{daysLeft} days to go</span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>{levelSummary(profile.subjects)}</span>
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/90">
              {overdueCount > 0
                ? `You have ${overdueCount} overdue ${overdueCount === 1 ? "task" : "tasks"}. Move one to today and make a start — small sessions add up.`
                : plannedSessions.length > 0
                  ? "You have a plan for today. Start with the first session and keep your focus on one thing at a time."
                  : "No sessions are planned yet today. Pick one topic and try a short focused session."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/learn" className={buttonStyles({ size: "sm" })}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Open learning workspace
              </Link>
              <Link href="/practice" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                <SquarePen className="h-3.5 w-3.5" aria-hidden="true" />
                Practise a question
              </Link>
            </div>
          </div>

          {/* Next up */}
          <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-[linear-gradient(140deg,color-mix(in_srgb,var(--accent)_16%,transparent),color-mix(in_srgb,var(--iris)_16%,transparent))] p-4 backdrop-blur-sm">
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full border border-accent/20"
              aria-hidden="true"
            />
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" aria-hidden="true" />
              Next study activity
            </p>
            {nextSession ? (
              <>
                <p className="mt-2.5 font-display text-[17px] font-semibold leading-snug tracking-tight text-foreground">
                  {nextSession.title}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Planned session · {getSubjectName(nextSession.subjectId)} · {formatMinutes(nextSession.minutes)}
                </p>
                <Link
                  href={`/learn?tool=tutor&subject=${nextSession.subjectId}${nextSession.topicId ? `&topic=${nextSession.topicId}` : ""}`}
                  className={buttonStyles({ variant: "primary", size: "sm", className: "mt-4 w-full" })}
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Start session
                </Link>
              </>
            ) : nextTask ? (
              <>
                <p className="mt-2.5 font-display text-[17px] font-semibold leading-snug tracking-tight text-foreground">
                  {nextTask.title}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  {getSubjectName(nextTask.subjectId)} · Due {formatRelativeDay(nextTask.deadline).toLowerCase()} ·{" "}
                  {formatMinutes(nextTask.durationMins)}
                </p>
                <Link href="/plan" className={buttonStyles({ variant: "primary", size: "sm", className: "mt-4 w-full" })}>
                  Open planner
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            ) : nextWeak ? (
              <>
                <p className="mt-2.5 font-display text-[17px] font-semibold leading-snug tracking-tight text-foreground">
                  Revise {nextWeak.topic.title}
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  Lowest mastery ({nextWeak.mastery}%) in {getSubjectName(nextWeak.subjectId)}.
                </p>
                <Link
                  href={`/learn?tool=tutor&subject=${nextWeak.subjectId}&topic=${nextWeak.topic.id}`}
                  className={buttonStyles({ variant: "primary", size: "sm", className: "mt-4 w-full" })}
                >
                  Start a session
                </Link>
              </>
            ) : (
              <>
                <p className="mt-2.5 font-display text-[17px] font-semibold leading-snug tracking-tight text-foreground">
                  Try a practice question
                </p>
                <p className="mt-1 text-[13px] text-muted">Short IB-style questions with mark schemes.</p>
                <Link href="/practice" className={buttonStyles({ variant: "primary", size: "sm", className: "mt-4 w-full" })}>
                  Open practice
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Stat tiles */}
      <section aria-label="Study statistics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div key={tile.label} className="rev-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{tile.label}</p>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent-soft text-accent">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2 font-display text-[28px] font-semibold leading-none tracking-tight tabular-nums text-foreground sm:text-[32px]">
                {tile.value}
              </p>
              <p className="mt-2 text-[12px] leading-snug text-muted">{tile.hint}</p>
              <ProgressBar value={tile.bar ?? 0} size="sm" className="mt-3" label={`${tile.label} progress`} />
            </div>
          );
        })}
      </section>

      {/* Quick actions */}
      <section aria-label="Quick actions">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-border/80 bg-surface/60 p-3.5 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-2/70 hover:shadow-[0_16px_40px_-24px_var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent transition-colors duration-200 group-hover:bg-accent group-hover:text-accent-foreground">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-foreground">{action.label}</span>
                  <span className="mt-0.5 hidden truncate text-[11px] text-muted sm:block">{action.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Today + Continue learning */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="rounded-2xl lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Today&apos;s overview</CardTitle>
              <CardDescription>Planned sessions, completed work and upcoming deadlines.</CardDescription>
            </div>
            <Link href="/plan" className="shrink-0 text-[13px] font-medium text-accent hover:underline">
              Open planner
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-border/80 bg-surface-2/50 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Planned</p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
                  {plannedSessions.length}
                </p>
                <p className="mt-1 text-[11px] text-muted">sessions left</p>
              </div>
              <div className="rounded-xl border border-border/80 bg-surface-2/50 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Completed</p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
                  {completedSessions.length}
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  {tasksDoneToday > 0 ? `${tasksDoneToday} tasks done` : "sessions today"}
                </p>
              </div>
              <div className="rounded-xl border border-border/80 bg-surface-2/50 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Due today</p>
                <p className="mt-1 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
                  {tasksDueToday.filter((t) => !t.completed).length}
                </p>
                <p className="mt-1 text-[11px] text-muted">open tasks</p>
              </div>
            </div>

            {overdueCount > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-[13px] text-amber-700 dark:text-amber-200">
                <span>
                  {overdueCount} overdue {overdueCount === 1 ? "task needs" : "tasks need"} a new date.
                </span>
                <Link href="/plan" className="font-medium underline underline-offset-4">
                  Reschedule
                </Link>
              </div>
            ) : null}

            <div className="grid gap-5 md:grid-cols-2">
              {/* Sessions */}
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Study sessions</h3>
                {todaySessions.length === 0 ? (
                  <p className="mt-3 text-[13px] leading-relaxed text-muted">
                    No sessions planned for today.{" "}
                    <Link href="/plan?new=1" className="font-medium text-accent hover:underline">
                      Add one
                    </Link>
                    .
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {[...plannedSessions, ...completedSessions].map((session) => {
                      const subject = getSubject(session.subjectId);
                      return (
                        <li
                          key={session.id}
                          className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-surface-2/30 px-3 py-2.5"
                        >
                          {session.completed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-foreground">{session.title}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
                              <span
                                className="inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                                aria-hidden="true"
                              />
                              {subject?.shortName ?? "Subject"} · {formatMinutes(session.minutes)}
                            </p>
                          </div>
                          <Badge variant={session.completed ? "success" : "neutral"}>
                            {session.completed ? "Done" : "Planned"}
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Deadlines */}
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Upcoming deadlines</h3>
                {upcoming.length === 0 ? (
                  <p className="mt-3 text-[13px] leading-relaxed text-muted">
                    Nothing due soon.{" "}
                    <Link href="/plan?new=1" className="font-medium text-accent hover:underline">
                      Add a task
                    </Link>{" "}
                    to plan ahead.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-1">
                    {upcoming.map((task) => {
                      const subject = getSubject(task.subjectId);
                      const rel = formatRelativeDay(task.deadline);
                      return (
                        <li
                          key={task.id}
                          className="group flex items-start gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-surface-2/70"
                        >
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            aria-label={`Mark "${task.title}" as complete`}
                            className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border border-border-strong text-transparent transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <CheckCircle2 className="hidden h-3.5 w-3.5 group-hover:block" aria-hidden="true" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-foreground">{task.title}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
                              <span
                                className="inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                                aria-hidden="true"
                              />
                              {subject?.shortName ?? "Subject"}
                              <span aria-hidden="true">·</span>
                              <span className={cn(rel === "Today" && "font-medium text-rose-500 dark:text-rose-400")}>{rel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <span className={cn("inline-block h-1.5 w-1.5 rounded-full", PRIORITY_DOT[task.priority])} aria-hidden="true" />
                                {task.priority}
                              </span>
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Continue learning */}
        <Card className="rounded-2xl lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Continue learning</CardTitle>
              <CardDescription>Recently opened topics, maps and practice.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {continueItems.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="Nothing to continue yet"
                description="Open a topic, start a tutor chat or answer a practice question. It will show up here."
                compact
                action={
                  <Link href="/learn" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    Open Learn
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-1.5">
                {continueItems.map((item) => {
                  const Icon = CONTINUE_ICON[item.kind] ?? BookOpen;
                  const subject = getSubject(item.subjectId);
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        className="group flex items-start gap-3 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-border/80 hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted transition-colors group-hover:border-accent/40 group-hover:bg-accent-soft group-hover:text-accent"
                          style={subject ? { borderLeftColor: subject.color, borderLeftWidth: 3 } : undefined}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-foreground">{item.title}</span>
                          <span className="mt-0.5 block truncate text-[12px] text-muted">{item.subtitle}</span>
                        </span>
                        <span className="mt-0.5 shrink-0 text-[11px] text-muted">{formatRelativeTime(item.at)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Academic progress */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="rounded-2xl lg:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Academic progress</CardTitle>
              <CardDescription>Mastery estimates across your selected subjects. Demo data.</CardDescription>
            </div>
            <Link href="/progress" className="shrink-0 text-[13px] font-medium text-accent hover:underline">
              Open progress
            </Link>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border/80 bg-surface-2/40 px-5 py-5 sm:w-48 sm:shrink-0">
                <MasteryRing value={overallMastery} label="Overall" />
                <p className="text-center text-[12px] leading-snug text-muted">
                  {practiceStats.accuracy !== null
                    ? `Practice accuracy: ${practiceStats.accuracy}%`
                    : "No practice accuracy yet"}
                </p>
              </div>
              <div className="min-w-0 flex-1 space-y-3.5">
                {selectedSubjects.length === 0 ? (
                  <p className="text-[13px] text-muted">
                    No subjects selected yet.{" "}
                    <Link href="/settings#subjects" className="font-medium text-accent hover:underline">
                      Choose your subjects
                    </Link>
                    .
                  </p>
                ) : (
                  selectedSubjects.map(({ subject, level }) => {
                    const mastery = getSubjectMastery(data, subject.id);
                    const topicCount = getTopicsBySubject(subject.id).length;
                    return (
                      <div key={subject.id}>
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: subject.color }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium text-foreground">{subject.name}</span>
                            <Badge variant="neutral" className="shrink-0">
                              {level}
                            </Badge>
                          </span>
                          <span className="shrink-0 tabular-nums text-muted">
                            {mastery === null ? "Not started" : `${mastery}%`}
                          </span>
                        </div>
                        <ProgressBar
                          value={mastery ?? 0}
                          size="sm"
                          className="mt-1.5"
                          label={`${subject.name} mastery`}
                          indicatorClassName={cn(
                            mastery === null && "bg-transparent",
                            mastery !== null && mastery < 50 && "bg-amber-500",
                          )}
                        />
                        <p className="mt-1 text-[11px] text-muted">
                          {topicCount} {topicCount === 1 ? "topic" : "topics"} in the demo syllabus
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {improvements.length > 0 ? (
              <div className="mt-5 border-t border-border pt-4">
                <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                  Recent improvement
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {improvements.map((item) => (
                    <span
                      key={item.topic.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/60 px-3 py-1.5 text-[12px]"
                    >
                      <span className="font-medium text-foreground">{item.topic.title}</span>
                      <span className="text-muted">
                        {item.from}% → {item.to}%
                      </span>
                      <span className="font-semibold text-emerald-500 dark:text-emerald-400">+{item.delta}</span>
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Needs attention */}
        <Card className="rounded-2xl lg:col-span-4">
          <CardHeader>
            <div>
              <CardTitle>Needs attention</CardTitle>
              <CardDescription>Your weakest topics right now.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {weakTopics.length === 0 ? (
              <EmptyState
                icon={Target}
                title="No weak topics flagged"
                description="Once topic mastery data exists, your weakest areas will be listed here."
                compact
              />
            ) : (
              <ul className="space-y-3">
                {weakTopics.map((item) => {
                  const subject = getSubject(item.subjectId);
                  return (
                    <li key={item.topic.id} className="rounded-xl border border-border/70 bg-surface-2/30 p-3">
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="truncate font-medium text-foreground">
                          {item.topic.code ? `${item.topic.code} · ` : ""}
                          {item.topic.title}
                        </span>
                        <span className="shrink-0 tabular-nums text-muted">{item.mastery}%</span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-muted">{subject?.name ?? "Subject"}</p>
                      <ProgressBar
                        value={item.mastery}
                        size="sm"
                        className="mt-2"
                        indicatorClassName="bg-amber-500"
                        label={`${item.topic.title} mastery`}
                      />
                      <div className="mt-2.5 flex gap-2">
                        <Link
                          href={`/learn?tool=tutor&subject=${item.subjectId}&topic=${item.topic.id}`}
                          className={buttonStyles({ variant: "secondary", size: "sm" })}
                        >
                          Revise
                        </Link>
                        <Link
                          href={`/practice?subject=${item.subjectId}`}
                          className={buttonStyles({ variant: "ghost", size: "sm" })}
                        >
                          Practice
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-4 border-t border-border pt-3 text-[12px] leading-snug text-muted">
              {subjectCount > 0 ? `${subjectCount} topics have mastery records. ` : ""}
              Open Progress to see topic-level detail and reflection.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
