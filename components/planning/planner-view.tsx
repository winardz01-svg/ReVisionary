"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListChecks,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { StudyTask } from "@/types";
import { useAppData } from "@/lib/store";
import { useInitialParam } from "@/lib/hooks";
import {
  getCompletedTaskCount,
  getIncompleteTasks,
  getOverdueTasks,
  getStudyMinutesThisWeek,
  getTasksCompletedToday,
  getTodayCompletedMinutes,
  getTodaySessions,
  getUpcomingTasks,
  getWeakTopics,
} from "@/lib/analytics";
import { SUBJECTS, getSubject, getSubjectName, getTopic, getTopicsBySubject } from "@/lib/data/subjects";
import {
  addDays,
  addDaysISO,
  cn,
  formatDateLong,
  formatDateShort,
  formatDayShort,
  formatMinutes,
  formatRelativeDay,
  parseISODate,
  startOfWeek,
  todayISO,
  toISODate,
} from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Label, Segmented, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";

type PlannerTab = "today" | "week" | "tasks";

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-500",
  low: "bg-border-strong",
};

const DURATION_PRESETS = [15, 25, 30, 45, 60, 90, 120];

export function PlannerView() {
  const { data } = useAppData();
  const { toast } = useToast();
  const initialNew = useInitialParam("new");
  const today = todayISO();

  const [tab, setTab] = useState<PlannerTab>("today");
  const [weekOffset, setWeekOffset] = useState(0);
  const [taskSubject, setTaskSubject] = useState("all");
  const [taskStatus, setTaskStatus] = useState<"all" | "active" | "completed">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [defaultDeadline, setDefaultDeadline] = useState(today);

  useEffect(() => {
    if (initialNew === "1") {
      setEditingTask(null);
      setDefaultDeadline(today);
      setDialogOpen(true);
    }
  }, [initialNew, today]);

  const openNewTask = (deadline = today) => {
    setEditingTask(null);
    setDefaultDeadline(deadline);
    setDialogOpen(true);
  };

  const openEditTask = (task: StudyTask) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const activeTasks = getIncompleteTasks(data);
  const todayTasks = data.tasks.filter((t) => t.deadline === today);
  const overdue = getOverdueTasks(data);
  const upcoming = getUpcomingTasks(data, 6).filter((t) => t.deadline > today);
  const todaySessions = getTodaySessions(data);

  // Weekly view data
  const weekStart = useMemo(() => {
    const base = startOfWeek(parseISODate(today));
    return addDays(base, weekOffset * 7);
  }, [today, weekOffset]);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekStartISO = toISODate(weekStart);
  const weekEndISO = toISODate(addDays(weekStart, 6));
  const minutesByDate = useMemo(() => {
    const map = new Map<string, number>();
    data.sessions.forEach((s) => {
      if (s.completed) map.set(s.date, (map.get(s.date) ?? 0) + s.minutes);
    });
    return map;
  }, [data.sessions]);

  // All tasks list
  const allTasks = useMemo(() => {
    const filtered = data.tasks.filter((t) => {
      if (taskSubject !== "all" && t.subjectId !== taskSubject) return false;
      if (taskStatus === "active" && t.completed) return false;
      if (taskStatus === "completed" && !t.completed) return false;
      return true;
    });
    const priorityOrder = { high: 0, medium: 1, low: 2 } as const;
    return filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (!a.completed) return a.deadline.localeCompare(b.deadline) || priorityOrder[a.priority] - priorityOrder[b.priority];
      return (b.completedAt ?? "").localeCompare(a.completedAt ?? "");
    });
  }, [data.tasks, taskSubject, taskStatus]);

  const taskSubjects = useMemo(() => {
    const ids = new Set(data.tasks.map((t) => t.subjectId));
    const list = SUBJECTS.filter((s) => ids.has(s.id));
    return list.length > 0 ? list : SUBJECTS;
  }, [data.tasks]);

  // Smart recommendations (local rules)
  const weakTopics = getWeakTopics(data, 50).slice(0, 2);
  const nextHigh = activeTasks
    .filter((t) => t.deadline >= today && t.deadline <= addDaysISO(today, 3) && t.priority === "high")
    .sort((a, b) => a.deadline.localeCompare(b.deadline))[0];
  const plannedMinutes = activeTasks.reduce((sum, t) => sum + t.durationMins, 0);

  const recommendations: { id: string; title: string; detail: string; href?: string; action?: () => void; actionLabel?: string }[] = [];
  if (overdue.length > 0) {
    recommendations.push({
      id: "overdue",
      title: `Reschedule ${overdue.length} overdue ${overdue.length === 1 ? "task" : "tasks"}`,
      detail: `“${overdue[0].title}” is past its deadline. Move it to a day with space.`,
      action: () => openEditTask(overdue[0]),
      actionLabel: "Reschedule",
    });
  }
  weakTopics.forEach((item) => {
    recommendations.push({
      id: `weak-${item.topic.id}`,
      title: `Revise ${item.topic.title}`,
      detail: `Mastery is ${item.mastery}% in ${getSubjectName(item.subjectId)}. A short session would help.`,
      href: `/learn?tool=tutor&subject=${item.subjectId}&topic=${item.topic.id}`,
      actionLabel: "Open tutor",
    });
  });
  if (nextHigh) {
    recommendations.push({
      id: "high",
      title: `Prepare for “${nextHigh.title}”`,
      detail: `High priority and due ${formatRelativeDay(nextHigh.deadline).toLowerCase()} (${formatMinutes(nextHigh.durationMins)} planned).`,
      action: () => openEditTask(nextHigh),
      actionLabel: "Open task",
    });
  }
  if (activeTasks.length > 0 && recommendations.length < 4) {
    recommendations.push({
      id: "balance",
      title: `${activeTasks.length} open ${activeTasks.length === 1 ? "task" : "tasks"} · ${formatMinutes(plannedMinutes)} planned`,
      detail: "Split long tasks into shorter sessions so it is easier to start.",
      action: () => openNewTask(today),
      actionLabel: "Add task",
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] leading-tight tracking-tight text-foreground">Study Planner</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Plan tasks, set deadlines and keep your revision balanced. Your plan is saved on this device.
          </p>
        </div>
        <Button onClick={() => openNewTask(today)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New task
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <Tabs
            ariaLabel="Planner views"
            value={tab}
            onChange={setTab}
            items={[
              { id: "today", label: "Today", icon: CalendarDays },
              { id: "week", label: "Week", icon: CalendarDays },
              { id: "tasks", label: "All tasks", icon: ListChecks, count: activeTasks.length },
            ]}
          />

          {tab === "today" ? (
            <Card>
              <CardHeader className="flex-wrap gap-2">
                <div>
                  <CardTitle>{formatDateLong(today)}</CardTitle>
                  <p className="mt-1 text-[13px] text-muted">
                    {todayTasks.filter((t) => !t.completed).length} open today ·{" "}
                    {formatMinutes(getTodayCompletedMinutes(data))} studied ·{" "}
                    {getTasksCompletedToday(data)} completed
                  </p>
                </div>
                <Badge variant="accent">Goal: {formatMinutes(data.settings.dailyGoalMins)}</Badge>
              </CardHeader>
              <CardContent className="space-y-5">
                {overdue.length > 0 ? (
                  <section>
                    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-rose-600 dark:text-rose-400">
                      Overdue
                    </h3>
                    <ul className="space-y-2">
                      {overdue.map((task) => (
                        <TaskRow key={task.id} task={task} onEdit={openEditTask} />
                      ))}
                    </ul>
                  </section>
                ) : null}

                <section>
                  <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Tasks due today</h3>
                  {todayTasks.length === 0 ? (
                    <EmptyState
                      icon={CalendarPlus}
                      title="Nothing due today"
                      description="Add a task for today or move one from another day."
                      compact
                      action={
                        <Button variant="secondary" size="sm" onClick={() => openNewTask(today)}>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add task
                        </Button>
                      }
                    />
                  ) : (
                    <ul className="space-y-2">
                      {[...todayTasks.filter((t) => !t.completed), ...todayTasks.filter((t) => t.completed)].map((task) => (
                        <TaskRow key={task.id} task={task} onEdit={openEditTask} />
                      ))}
                    </ul>
                  )}
                </section>

                {todaySessions.length > 0 ? (
                  <section>
                    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                      Today&apos;s sessions
                    </h3>
                    <ul className="space-y-1.5">
                      {todaySessions.map((session) => {
                        const subject = getSubject(session.subjectId);
                        return (
                          <li key={session.id} className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2 text-[13px]">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate text-foreground">{session.title}</span>
                            <span className="shrink-0 text-[12px] text-muted">{formatMinutes(session.minutes)}</span>
                            <Badge variant={session.completed ? "success" : "neutral"}>
                              {session.completed ? "Done" : "Planned"}
                            </Badge>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ) : null}

                {upcoming.length > 0 ? (
                  <section>
                    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Up next</h3>
                    <ul className="space-y-2">
                      {upcoming.map((task) => (
                        <TaskRow key={task.id} task={task} onEdit={openEditTask} />
                      ))}
                    </ul>
                  </section>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {tab === "week" ? (
            <Card>
              <CardHeader className="flex-wrap gap-3">
                <div>
                  <CardTitle>
                    {formatDateShort(weekStartISO)} – {formatDateShort(weekEndISO)}
                  </CardTitle>
                  <p className="mt-1 text-[13px] text-muted">
                    Click a task to edit it, or use + to add a task on that day.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="secondary" size="icon-sm" onClick={() => setWeekOffset((w) => w - 1)} aria-label="Previous week">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setWeekOffset(0)} disabled={weekOffset === 0}>
                    This week
                  </Button>
                  <Button variant="secondary" size="icon-sm" onClick={() => setWeekOffset((w) => w + 1)} aria-label="Next week">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
                  {weekDays.map((date) => {
                    const iso = toISODate(date);
                    const isToday = iso === today;
                    const dayTasks = data.tasks
                      .filter((t) => t.deadline === iso)
                      .sort((a, b) => Number(a.completed) - Number(b.completed));
                    const studied = minutesByDate.get(iso) ?? 0;
                    return (
                      <div
                        key={iso}
                        className={cn(
                          "flex min-h-[170px] flex-col rounded-lg border p-2",
                          isToday ? "border-accent/50 bg-accent-soft/30" : "border-border bg-surface-2/40",
                        )}
                      >
                        <div className="flex items-baseline justify-between px-1 pb-1.5">
                          <span className={cn("text-[11px] font-semibold uppercase tracking-[0.08em]", isToday ? "text-accent" : "text-muted")}>
                            {formatDayShort(date)}
                          </span>
                          <span className={cn("text-[12px] tabular-nums", isToday ? "font-semibold text-accent" : "text-muted")}>
                            {date.getDate()}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col gap-1.5">
                          {dayTasks.map((task) => {
                            const subject = getSubject(task.subjectId);
                            return (
                              <button
                                key={task.id}
                                type="button"
                                onClick={() => openEditTask(task)}
                                style={{ borderLeftColor: subject?.color ?? "var(--accent)" }}
                                className={cn(
                                  "w-full rounded-md border border-l-[3px] border-border bg-surface px-2 py-1.5 text-left transition-colors hover:border-border-strong cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                  task.completed && "opacity-60",
                                )}
                              >
                                <span
                                  className={cn(
                                    "line-clamp-2 text-[11px] font-medium leading-snug",
                                    task.completed ? "text-muted line-through" : "text-foreground",
                                  )}
                                >
                                  {task.title}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                                  <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOT[task.priority])} aria-hidden="true" />
                                  {formatMinutes(task.durationMins)}
                                  {task.completed ? " · Done" : ""}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {studied > 0 ? (
                          <p className="mt-1.5 px-1 text-[10px] text-muted">{formatMinutes(studied)} studied</p>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => openNewTask(iso)}
                          aria-label={`Add a task on ${formatDateShort(iso)}`}
                          className="mt-1.5 flex h-6 w-full items-center justify-center gap-1 rounded-md border border-dashed border-border text-[11px] text-muted transition-colors hover:border-accent/50 hover:bg-surface hover:text-accent cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          Add
                        </button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {tab === "tasks" ? (
            <Card>
              <CardHeader className="flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="w-full sm:w-52">
                    <Select
                      aria-label="Filter tasks by subject"
                      value={taskSubject}
                      onChange={(e) => setTaskSubject(e.target.value)}
                    >
                      <option value="all">All subjects</option>
                      {taskSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Badge variant="neutral">
                    {getCompletedTaskCount(data)} completed · {activeTasks.length} open
                  </Badge>
                </div>
                <Segmented
                  className="sm:w-auto"
                  options={[
                    { value: "all", label: "All" },
                    { value: "active", label: "Active" },
                    { value: "completed", label: "Completed" },
                  ]}
                  value={taskStatus}
                  onChange={setTaskStatus}
                />
              </CardHeader>
              <CardContent>
                {allTasks.length === 0 ? (
                  <EmptyState
                    icon={ListChecks}
                    title="No tasks match these filters"
                    description="Change the filter, or add a new study task."
                    action={
                      <Button variant="secondary" size="sm" onClick={() => openNewTask(today)}>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        New task
                      </Button>
                    }
                  />
                ) : (
                  <ul className="space-y-2">
                    {allTasks.map((task) => (
                      <TaskRow key={task.id} task={task} onEdit={openEditTask} />
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Right rail */}
        <div className="min-w-0 space-y-4">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Smart recommendations</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">
                  Local suggestions from your deadlines, mastery and plan.
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {recommendations.length === 0 ? (
                <p className="text-[13px] leading-relaxed text-muted">
                  Nothing needs attention right now. Add tasks or complete a practice question to get suggestions.
                </p>
              ) : (
                recommendations.slice(0, 4).map((rec) => (
                  <div key={rec.id} className="rounded-lg border border-border bg-surface-2/60 p-3">
                    <p className="text-[13px] font-medium leading-snug text-foreground">{rec.title}</p>
                    <p className="mt-1 text-[12px] leading-snug text-muted">{rec.detail}</p>
                    {rec.href ? (
                      <Link href={rec.href} className="mt-2 inline-flex text-[12px] font-medium text-accent hover:underline">
                        {rec.actionLabel ?? "Open"} →
                      </Link>
                    ) : rec.action ? (
                      <button
                        type="button"
                        onClick={rec.action}
                        className="mt-2 inline-flex text-[12px] font-medium text-accent hover:underline cursor-pointer"
                      >
                        {rec.actionLabel ?? "Open"} →
                      </button>
                    ) : null}
                  </div>
                ))
              )}
              <div className="border-t border-border pt-3">
                <p className="mb-2 flex items-center gap-1.5 text-[12px] font-medium text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  AI recommendations
                </p>
                <AiSetupNotice compact feature="AI study recommendations" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>This week</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-muted">Studied this week</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMinutes(getStudyMinutesThisWeek(data))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Studied today</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatMinutes(getTodayCompletedMinutes(data))}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Open tasks</span>
                <span className="font-medium tabular-nums text-foreground">{activeTasks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Planned time left</span>
                <span className="font-medium tabular-nums text-foreground">{formatMinutes(plannedMinutes)}</span>
              </div>
              <Link href="/progress" className="mt-1 inline-flex text-[12px] font-medium text-accent hover:underline">
                Open progress →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {dialogOpen ? (
        <TaskDialog
          task={editingTask}
          defaultDeadline={defaultDeadline}
          onClose={() => setDialogOpen(false)}
          onSaved={() => setDialogOpen(false)}
        />
      ) : null}
    </div>
  );
}

function TaskRow({ task, onEdit }: { task: StudyTask; onEdit: (task: StudyTask) => void }) {
  const { toggleTask, deleteTask } = useAppData();
  const { toast } = useToast();
  const subject = getSubject(task.subjectId);
  const topic = getTopic(task.topicId);
  const overdue = !task.completed && task.deadline < todayISO();

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
        task.completed ? "border-border bg-surface-2/50" : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <button
        type="button"
        onClick={() => {
          toggleTask(task.id);
          toast({
            title: task.completed ? "Task reopened" : "Task completed",
            description: task.title,
            variant: task.completed ? "default" : "success",
          });
        }}
        aria-label={task.completed ? `Reopen "${task.title}"` : `Complete "${task.title}"`}
        aria-pressed={task.completed}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          task.completed
            ? "border-accent bg-accent text-accent-foreground"
            : "border-border-strong text-transparent hover:border-accent hover:text-accent",
        )}
      >
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-[13px] font-medium leading-snug",
            task.completed ? "text-muted line-through" : "text-foreground",
          )}
        >
          {task.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
              aria-hidden="true"
            />
            {subject?.shortName ?? "Subject"}
          </span>
          {topic ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{topic.title}</span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          <span className={cn(overdue && "font-medium text-rose-600 dark:text-rose-400")}>
            {task.completed ? "Completed" : overdue ? `Overdue · ${formatRelativeDay(task.deadline)}` : formatRelativeDay(task.deadline)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatMinutes(task.durationMins)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 capitalize">
            <span className={cn("inline-block h-1.5 w-1.5 rounded-full", PRIORITY_DOT[task.priority])} aria-hidden="true" />
            {task.priority}
          </span>
        </p>
        {task.notes ? <p className="mt-1 line-clamp-1 text-[12px] italic text-muted">{task.notes}</p> : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            deleteTask(task.id);
            toast({ title: "Task deleted", description: task.title, variant: "default" });
          }}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-rose-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}

function TaskDialog({
  task,
  defaultDeadline,
  onClose,
  onSaved,
}: {
  task: StudyTask | null;
  defaultDeadline: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data, addTask, updateTask } = useAppData();
  const { toast } = useToast();

  const subjectOptions = useMemo(() => {
    const list = data.profile.subjects
      .map((s) => getSubject(s.subjectId))
      .filter((s): s is NonNullable<typeof s> => Boolean(s));
    const base = list.length > 0 ? list : SUBJECTS;
    if (task && !base.some((s) => s.id === task.subjectId)) {
      const extra = getSubject(task.subjectId);
      if (extra) return [...base, extra];
    }
    return base;
  }, [data.profile.subjects, task]);

  const [title, setTitle] = useState(task?.title ?? "");
  const [subjectId, setSubjectId] = useState(task?.subjectId ?? subjectOptions[0]?.id ?? "biology");
  const [topicId, setTopicId] = useState(task?.topicId ?? "");
  const [deadline, setDeadline] = useState(task?.deadline ?? defaultDeadline);
  const [priority, setPriority] = useState<StudyTask["priority"]>(task?.priority ?? "medium");
  const [duration, setDuration] = useState(task?.durationMins ?? data.settings.preferredSessionMins);
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [formError, setFormError] = useState<string | null>(null);

  const topics = getTopicsBySubject(subjectId);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (cleanTitle.length === 0) {
      setFormError("Add a task title.");
      return;
    }
    if (!deadline) {
      setFormError("Choose a deadline.");
      return;
    }
    if (!Number.isFinite(duration) || duration < 5 || duration > 300) {
      setFormError("Estimated duration must be between 5 and 300 minutes.");
      return;
    }
    const payload = {
      title: cleanTitle,
      subjectId,
      topicId: topicId || undefined,
      deadline,
      priority,
      durationMins: Math.round(duration),
      notes: notes.trim() || undefined,
    };
    if (task) {
      updateTask(task.id, payload);
      toast({ title: "Task updated", description: cleanTitle, variant: "success" });
    } else {
      addTask(payload);
      toast({ title: "Task added", description: `${cleanTitle} · due ${formatRelativeDay(deadline).toLowerCase()}`, variant: "success" });
    }
    onSaved();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={task ? "Edit task" : "New study task"}
      description="Give the task a subject, deadline and realistic duration."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form">
            {task ? "Save changes" : "Create task"}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Task title" htmlFor="task-title">
          <Input
            id="task-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Review cell membrane transport"
            autoFocus
            maxLength={90}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" htmlFor="task-subject">
            <Select
              id="task-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setTopicId("");
              }}
            >
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Topic (optional)" htmlFor="task-topic">
            <Select id="task-topic" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">No specific topic</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code ? `${t.code} · ${t.title}` : t.title}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Deadline" htmlFor="task-deadline">
            <Input id="task-deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </Field>
          <Field label="Estimated duration (minutes)" htmlFor="task-duration">
            <Input
              id="task-duration"
              type="number"
              min={5}
              max={300}
              step={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
            />
          </Field>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDuration(preset)}
              className={cn(
                "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                duration === preset
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-muted hover:text-foreground",
              )}
            >
              {preset} min
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Segmented
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
            value={priority}
            onChange={setPriority}
          />
        </div>

        <Field label="Notes (optional)" htmlFor="task-notes">
          <Textarea
            id="task-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="What exactly will you do in this session?"
            className="min-h-[80px]"
          />
        </Field>

        {formError ? (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
            {formError}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
