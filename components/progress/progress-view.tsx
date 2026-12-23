"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, TrendingUp } from "lucide-react";
import type { MasteryStatus, Topic } from "@/types";
import { useAppData } from "@/lib/store";
import {
  MASTERY_LABELS,
  getCompletedTaskCount,
  getMasteryMap,
  getOverallMastery,
  getPracticeStats,
  getSelectedSubjectIds,
  getSessionsSorted,
  getStudyByDay,
  getStudyMinutesThisWeek,
  getStudyMinutesTotal,
  getStudyStreak,
  getSubjectAccuracy,
  getSubjectMastery,
  getTopImprovements,
  getWeakTopics,
  masteryStatus,
} from "@/lib/analytics";
import { getSubject, getSubjectName, getTopicsBySubject } from "@/lib/data/subjects";
import { cn, formatDateShort, formatMinutes, formatRelativeTime, parseISODate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select, Switch } from "@/components/ui/form";
import { ProgressBar } from "@/components/ui/progress";
import { BarChart, MasteryRing } from "./charts";
import { ReflectionPanel } from "./reflection";

const STATUS_VARIANT: Record<MasteryStatus, "success" | "warning" | "danger"> = {
  strong: "success",
  partial: "warning",
  "needs-revision": "danger",
};

const TOOL_LABELS: Record<string, string> = {
  learn: "Learn",
  tutor: "Tutor",
  summarizer: "Summary",
  quiz: "Quiz",
  analogies: "Analogies",
  "mind-map": "Mind map",
  diagnosis: "Diagnosis",
  council: "Council",
  practice: "Practice",
  review: "Review",
  planning: "Planning",
};

export function ProgressView() {
  const { data } = useAppData();
  const [topicSubject, setTopicSubject] = useState("all");
  const [weakOnly, setWeakOnly] = useState(false);

  const selectedIds = getSelectedSubjectIds(data);
  const overall = getOverallMastery(data);
  const masteryMap = getMasteryMap(data);
  const practiceStats = getPracticeStats(data);
  const accuracyBySubject = getSubjectAccuracy(data);
  const improvements = getTopImprovements(data, 4);
  const weakTopics = getWeakTopics(data, 50);
  const streak = getStudyStreak(data);
  const study14 = getStudyByDay(data, 14);
  const sessions = getSessionsSorted(data).slice(0, 9);
  const chosenSubjects = data.profile.subjects
    .map((s) => ({ ...s, subject: getSubject(s.subjectId) }))
    .filter((s): s is typeof s & { subject: NonNullable<ReturnType<typeof getSubject>> } => Boolean(s.subject));

  const topicRows = useMemo(() => {
    const rows: { topic: Topic; subjectId: string; value: number | null; updatedAt?: string }[] = [];
    selectedIds.forEach((subjectId) => {
      if (topicSubject !== "all" && topicSubject !== subjectId) return;
      getTopicsBySubject(subjectId).forEach((topic) => {
        const entry = masteryMap.get(topic.id);
        const value = entry ? entry.latest.value : null;
        if (weakOnly && (value === null || value >= 50)) return;
        rows.push({ topic, subjectId, value, updatedAt: entry?.latest.recordedAt });
      });
    });
    return rows.sort((a, b) => {
      if (a.value === null && b.value === null) return a.topic.title.localeCompare(b.topic.title);
      if (a.value === null) return 1;
      if (b.value === null) return -1;
      return a.value - b.value;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, topicSubject, weakOnly, masteryMap, selectedIds.join(",")]);

  const studyChart = study14.map((day) => ({
    label: String(parseISODate(day.date).getDate()),
    value: day.minutes,
    highlight: day.isToday,
    title: formatDateShort(day.date),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] leading-tight tracking-tight text-foreground">Progress</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Mastery, practice accuracy and study time from your local activity. Demo data is included so the page is
            useful from day one.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">Demo data + your activity</Badge>
          {streak > 0 ? <Badge variant="accent">{streak}-day study streak</Badge> : null}
        </div>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Overall mastery"
          value={overall === null ? "—" : `${overall}%`}
          hint="Average across selected subjects"
        />
        <StatTile
          label="Practice accuracy"
          value={practiceStats.accuracy === null ? "—" : `${practiceStats.accuracy}%`}
          hint={
            practiceStats.completed > 0
              ? `${practiceStats.completed} completed · ${practiceStats.accuracy ?? 0}% self-assessed`
              : "No marked practice yet"
          }
        />
        <StatTile
          label="Study time (7 days)"
          value={formatMinutes(getStudyMinutesTotal(data, 7))}
          hint={`This week: ${formatMinutes(getStudyMinutesThisWeek(data))}`}
        />
        <StatTile
          label="Tasks completed"
          value={String(getCompletedTaskCount(data))}
          hint={`${data.tasks.filter((t) => !t.completed).length} still open`}
        />
      </div>

      {/* Overall + by subject */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Overall learning progress</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Latest mastery estimate per topic.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex justify-center">
              <MasteryRing value={overall} size={148} stroke={11} label="Overall" />
            </div>
            {improvements.length > 0 ? (
              <div>
                <h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Recent improvements
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {improvements.map((item) => (
                    <li key={item.topic.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-[12px]">
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">{item.topic.title}</span>
                        <span className="block truncate text-[11px] text-muted">{getSubjectName(item.subjectId)}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block tabular-nums text-muted">
                          {item.from}% → {item.to}%
                        </span>
                        <span className="block font-semibold text-emerald-600 dark:text-emerald-400">+{item.delta}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-[13px] leading-relaxed text-muted">
                No improvements recorded yet. Mastery changes appear here after practice or diagnoses.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Progress by subject</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Average topic mastery for each selected subject.</p>
            </div>
            <Link href="/settings#subjects" className="shrink-0 text-[13px] font-medium text-accent hover:underline">
              Edit subjects
            </Link>
          </CardHeader>
          <CardContent>
            {chosenSubjects.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No subjects selected"
                description="Choose your IB subjects in Settings to see subject-level progress."
                compact
                action={
                  <Link href="/settings#subjects" className={buttonStyles({ variant: "primary", size: "sm" })}>
                    Choose subjects
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3.5">
                {chosenSubjects.map(({ subject, level }) => {
                  const mastery = getSubjectMastery(data, subject.id);
                  const weakCount = getTopicsBySubject(subject.id).filter((t) => {
                    const entry = masteryMap.get(t.id);
                    return entry && entry.latest.value < 50;
                  }).length;
                  return (
                    <li key={subject.id}>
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
                        {weakCount > 0 ? `${weakCount} ${weakCount === 1 ? "topic needs" : "topics need"} revision` : "No topics flagged for revision"}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Topic mastery */}
      <Card>
        <CardHeader className="flex-wrap gap-3">
          <div>
            <CardTitle>Topic-level mastery</CardTitle>
            <p className="mt-1 text-[13px] text-muted">
              Sorted from weakest to strongest. Topics without a record come last.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-48">
              <Select
                aria-label="Filter topics by subject"
                value={topicSubject}
                onChange={(e) => setTopicSubject(e.target.value)}
              >
                <option value="all">All selected subjects</option>
                {chosenSubjects.map(({ subject }) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </Select>
            </div>
            <Switch
              id="weak-only"
              checked={weakOnly}
              onChange={setWeakOnly}
              label="Weak topics only"
            />
          </div>
        </CardHeader>
        <CardContent>
          {chosenSubjects.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No subjects selected"
              description="Choose at least one subject in Settings to see topic mastery."
              compact
            />
          ) : topicRows.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No topics match"
              description="Turn off the weak-only filter or choose another subject."
              compact
            />
          ) : (
            <ul className="grid gap-x-6 gap-y-3 md:grid-cols-2">
              {topicRows.map((row) => {
                const status = row.value === null ? null : masteryStatus(row.value);
                return (
                  <li key={row.topic.id} className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/learn?tool=tutor&subject=${row.subjectId}&topic=${row.topic.id}`}
                        className="min-w-0 truncate text-[13px] font-medium text-foreground hover:text-accent"
                      >
                        {row.topic.code ? `${row.topic.code} · ` : ""}
                        {row.topic.title}
                      </Link>
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span className="tabular-nums text-[12px] text-muted">
                          {row.value === null ? "—" : `${row.value}%`}
                        </span>
                        {status ? (
                          <Badge variant={STATUS_VARIANT[status]}>{MASTERY_LABELS[status]}</Badge>
                        ) : (
                          <Badge variant="neutral">Not started</Badge>
                        )}
                      </span>
                    </div>
                    <ProgressBar
                      value={row.value ?? 0}
                      size="sm"
                      className="mt-1.5"
                      label={`${row.topic.title} mastery`}
                      indicatorClassName={cn(
                        row.value === null && "bg-transparent",
                        row.value !== null && row.value < 50 && "bg-amber-500",
                      )}
                    />
                    <p className="mt-1 text-[11px] text-muted">
                      {getSubjectName(row.subjectId)}
                      {row.updatedAt ? ` · updated ${formatRelativeTime(row.updatedAt)}` : " · no data yet"}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
          {weakTopics.length > 0 ? (
            <p className="mt-4 border-t border-border pt-3 text-[12px] leading-snug text-muted">
              {weakTopics.length} {weakTopics.length === 1 ? "topic is" : "topics are"} below 50% mastery.{" "}
              <Link href="/practice" className="font-medium text-accent hover:underline">
                Try a practice question
              </Link>{" "}
              to build evidence.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {/* Accuracy + study time */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Practice accuracy</CardTitle>
              <p className="mt-1 text-[13px] text-muted">
                Self-assessed marks from completed practice answers.
              </p>
            </div>
            <Link href="/practice?view=history" className="shrink-0 text-[13px] font-medium text-accent hover:underline">
              Practice history
            </Link>
          </CardHeader>
          <CardContent>
            {accuracyBySubject.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No marked answers yet"
                description="Complete a question, reveal the mark scheme and save a self-assessment."
                compact
                action={
                  <Link href="/practice" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                    Open practice
                  </Link>
                }
              />
            ) : (
              <ul className="space-y-3">
                {accuracyBySubject.map((row) => (
                  <li key={row.subjectId}>
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="inline-block h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: getSubject(row.subjectId)?.color ?? "var(--accent)" }}
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium text-foreground">{getSubjectName(row.subjectId)}</span>
                      </span>
                      <span className="shrink-0 tabular-nums text-muted">
                        {row.accuracy}% · {row.marksAwarded}/{row.marksAvailable}
                      </span>
                    </div>
                    <ProgressBar
                      value={row.accuracy}
                      size="sm"
                      className="mt-1.5"
                      indicatorClassName={cn(row.accuracy < 60 && "bg-amber-500")}
                      label={`${getSubjectName(row.subjectId)} accuracy`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Study time — last 14 days</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Minutes from completed study sessions.</p>
            </div>
            <Badge variant="neutral">Total {formatMinutes(getStudyMinutesTotal(data, 14))}</Badge>
          </CardHeader>
          <CardContent>
            <div className="rev-scroll overflow-x-auto">
              <div className="min-w-[420px]">
                <BarChart data={studyChart} height={130} unit="m" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted">
              <span>
                This week: <span className="font-medium text-foreground">{formatMinutes(getStudyMinutesThisWeek(data))}</span>
              </span>
              <span>
                14-day total:{" "}
                <span className="font-medium text-foreground">{formatMinutes(getStudyMinutesTotal(data, 14))}</span>
              </span>
              <span>
                Daily goal: <span className="font-medium text-foreground">{formatMinutes(data.settings.dailyGoalMins)}</span>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session history */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Study session history</CardTitle>
            <p className="mt-1 text-[13px] text-muted">Recent sessions from demo data and your own activity.</p>
          </div>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="No study sessions yet"
              description="Complete a practice question, generate a summary or pass a quiz to log a session."
              compact
            />
          ) : (
            <ul className="divide-y divide-border">
              {sessions.map((session) => {
                const subject = getSubject(session.subjectId);
                return (
                  <li key={session.id} className="flex flex-wrap items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-foreground">{session.title}</p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        {subject?.shortName ?? "Subject"} · {TOOL_LABELS[session.tool] ?? session.tool} ·{" "}
                        {formatRelativeTime(session.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12px] tabular-nums text-muted">{formatMinutes(session.minutes)}</span>
                    <Badge variant={session.completed ? "success" : "neutral"}>
                      {session.completed ? "Completed" : "Planned"}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <ReflectionPanel />
    </div>
  );
}

function StatTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 rev-shadow">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className="mt-1.5 font-display text-[28px] leading-none text-foreground">{value}</p>
      <p className="mt-1.5 text-[12px] leading-snug text-muted">{hint}</p>
    </div>
  );
}
