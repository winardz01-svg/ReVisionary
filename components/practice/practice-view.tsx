"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  History as HistoryIcon,
  Library,
  SearchX,
  SquarePen,
  Target,
} from "lucide-react";
import type { PracticeQuestion } from "@/types";
import { useAppData } from "@/lib/store";
import { useInitialParam } from "@/lib/hooks";
import {
  DIFFICULTY_LABELS,
  PRACTICE_QUESTIONS,
  QUESTION_TYPE_LABELS,
  QUESTION_YEARS,
  getPracticeQuestion,
} from "@/lib/data/questions";
import { SUBJECTS, TOPICS, getSubject, getSubjectName, getTopic, getTopicTitle } from "@/lib/data/subjects";
import { getPracticeStats, getSubjectAccuracy, getWeakPracticeAreas } from "@/lib/analytics";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/form";
import { ProgressBar } from "@/components/ui/progress";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";

type PracticeTab = "library" | "saved" | "history";

const ANSWERED_SUBJECTS = SUBJECTS.filter((s) => PRACTICE_QUESTIONS.some((q) => q.subjectId === s.id));
const QUESTION_TOPIC_IDS = new Set(PRACTICE_QUESTIONS.map((q) => q.topicId));

export function PracticeView() {
  const { data, toggleSaved } = useAppData();
  const { toast } = useToast();
  const initialView = useInitialParam("view");
  const initialSubject = useInitialParam("subject");

  const [tab, setTab] = useState<PracticeTab>("library");
  const [query, setQuery] = useState("");
  const [subjectId, setSubjectId] = useState("all");
  const [level, setLevel] = useState("all");
  const [topicId, setTopicId] = useState("all");
  const [subtopic, setSubtopic] = useState("all");
  const [year, setYear] = useState("all");
  const [paper, setPaper] = useState("all");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");

  useEffect(() => {
    if (initialView === "library" || initialView === "saved" || initialView === "history") {
      setTab(initialView);
    }
  }, [initialView]);

  useEffect(() => {
    if (initialSubject && getSubject(initialSubject)) setSubjectId(initialSubject);
  }, [initialSubject]);

  const stats = getPracticeStats(data);
  const savedList = useMemo(
    () => PRACTICE_QUESTIONS.filter((q) => data.attempts[q.id]?.savedForLater),
    [data.attempts],
  );

  const topicOptions = useMemo(
    () =>
      TOPICS.filter(
        (t) => QUESTION_TOPIC_IDS.has(t.id) && (subjectId === "all" || t.subjectId === subjectId),
      ),
    [subjectId],
  );

  const subtopicOptions = useMemo(() => {
    const set = new Set<string>();
    PRACTICE_QUESTIONS.forEach((q) => {
      if (subjectId !== "all" && q.subjectId !== subjectId) return;
      if (topicId !== "all" && q.topicId !== topicId) return;
      set.add(q.subtopic);
    });
    return Array.from(set).sort();
  }, [subjectId, topicId]);

  const filtered = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return PRACTICE_QUESTIONS.filter((q) => {
      if (subjectId !== "all" && q.subjectId !== subjectId) return false;
      if (level !== "all" && q.level !== level) return false;
      if (topicId !== "all" && q.topicId !== topicId) return false;
      if (subtopic !== "all" && q.subtopic !== subtopic) return false;
      if (year !== "all" && String(q.year) !== year) return false;
      if (paper !== "all" && q.paper !== paper) return false;
      if (type !== "all" && q.type !== type) return false;
      if (difficulty !== "all" && q.difficulty !== difficulty) return false;
      if (tokens.length > 0) {
        const haystack = `${q.prompt} ${q.subtopic} ${getTopicTitle(q.topicId)} ${getSubjectName(q.subjectId)}`.toLowerCase();
        if (!tokens.every((t) => haystack.includes(t))) return false;
      }
      return true;
    });
  }, [query, subjectId, level, topicId, subtopic, year, paper, type, difficulty]);

  const hasFilters =
    query.trim() !== "" ||
    subjectId !== "all" ||
    level !== "all" ||
    topicId !== "all" ||
    subtopic !== "all" ||
    year !== "all" ||
    paper !== "all" ||
    type !== "all" ||
    difficulty !== "all";

  const clearFilters = () => {
    setQuery("");
    setSubjectId("all");
    setLevel("all");
    setTopicId("all");
    setSubtopic("all");
    setYear("all");
    setPaper("all");
    setType("all");
    setDifficulty("all");
  };

  const handleSavedToggle = (question: PracticeQuestion) => {
    const wasSaved = Boolean(data.attempts[question.id]?.savedForLater);
    toggleSaved(question.id);
    toast({
      title: wasSaved ? "Removed from saved questions" : "Saved for later",
      description: question.subtopic,
      variant: wasSaved ? "default" : "success",
    });
  };

  const renderQuestionCard = (question: PracticeQuestion) => {
    const attempt = data.attempts[question.id];
    const saved = Boolean(attempt?.savedForLater);
    const completed = attempt?.status === "completed";
    const subject = getSubject(question.subjectId);
    const topic = getTopic(question.topicId);
    return (
      <article
        key={question.id}
        className="group rounded-xl border border-border bg-surface p-4 rev-shadow transition-colors hover:border-border-strong"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-foreground">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                aria-hidden="true"
              />
              {subject?.name ?? "Subject"}
            </span>
            <Badge variant="outline">{question.level}</Badge>
            <Badge variant="neutral">{DIFFICULTY_LABELS[question.difficulty]}</Badge>
            <Badge variant="neutral">Original demo</Badge>
            {completed ? <Badge variant="success">Completed</Badge> : null}
            {attempt && attempt.answer.trim() && !completed ? <Badge variant="warning">In progress</Badge> : null}
            {saved ? <Badge variant="accent">Saved</Badge> : null}
          </div>
          <button
            type="button"
            onClick={() => handleSavedToggle(question)}
            aria-label={saved ? `Remove "${question.subtopic}" from saved questions` : `Save "${question.subtopic}" for later`}
            aria-pressed={saved}
            className={cn(
              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              saved
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground",
            )}
          >
            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>

        <Link href={`/practice/${question.id}`} className="mt-2.5 block focus-visible:outline-none">
          <h3 className="line-clamp-2 text-[14px] font-medium leading-snug text-foreground transition-colors group-hover:text-accent">
            {question.prompt}
          </h3>
        </Link>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-muted">
          <span>{topic?.code ? `${topic.code} · ${topic.title}` : "Topic"}</span>
          <span aria-hidden="true">·</span>
          <span>{question.subtopic}</span>
          <span aria-hidden="true">·</span>
          <span>
            {question.paper} · {question.session} {question.year} · {question.questionNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span>{QUESTION_TYPE_LABELS[question.type]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-foreground">{question.marks} marks</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link
            href={`/practice/${question.id}`}
            className={buttonStyles({ size: "sm", variant: completed ? "secondary" : "primary" })}
          >
            {completed ? "Review question" : attempt?.answer.trim() ? "Continue answer" : "Open question"}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          {completed && typeof attempt?.selfScore === "number" ? (
            <span className="text-[12px] text-muted">
              Self-assessed {attempt.selfScore}/{question.marks}
            </span>
          ) : null}
          {attempt?.aiFeedback ? <Badge variant="accent">AI feedback saved</Badge> : null}
        </div>
      </article>
    );
  };

  // ---------------- History tab data ----------------
  const subjectAccuracy = getSubjectAccuracy(data);
  const weakAreas = getWeakPracticeAreas(data);
  const recentAttempts = Object.values(data.attempts)
    .filter((a) => a.answer.trim() || a.status === "completed" || a.savedForLater)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] leading-tight tracking-tight text-foreground">Practice</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Work through IB-style questions, write your answer, then reveal the mark scheme and check your work.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">{PRACTICE_QUESTIONS.length} demo questions</Badge>
          {stats.savedCount > 0 ? <Badge variant="accent">{stats.savedCount} saved</Badge> : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          ariaLabel="Practice sections"
          value={tab}
          onChange={setTab}
          items={[
            { id: "library", label: "Question library", icon: Library },
            { id: "saved", label: "Saved", icon: Bookmark, count: savedList.length },
            { id: "history", label: "Practice history", icon: HistoryIcon },
          ]}
        />
        <p className="text-[12px] leading-snug text-muted">
          Demo questions are original Revisionary content, not official IB past papers.
        </p>
      </div>

      {tab === "library" ? (
        <div className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader className="flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-sm">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions, topics or subtopics…"
                  aria-label="Search questions"
                  className="pr-3"
                />
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <p className="text-[13px] text-muted">
                  Showing <span className="font-medium text-foreground">{filtered.length}</span> of {PRACTICE_QUESTIONS.length}
                </p>
                {hasFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-[13px] font-medium text-accent hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="filter-subject">Subject</Label>
                  <Select
                    id="filter-subject"
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      setTopicId("all");
                      setSubtopic("all");
                    }}
                  >
                    <option value="all">All subjects</option>
                    {ANSWERED_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-level">Level</Label>
                  <Select id="filter-level" value={level} onChange={(e) => setLevel(e.target.value)}>
                    <option value="all">HL and SL</option>
                    <option value="HL">HL</option>
                    <option value="SL">SL</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-topic">Topic</Label>
                  <Select
                    id="filter-topic"
                    value={topicId}
                    onChange={(e) => {
                      setTopicId(e.target.value);
                      setSubtopic("all");
                    }}
                  >
                    <option value="all">All topics</option>
                    {topicOptions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.code ? `${t.code} · ${t.title}` : t.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-subtopic">Subtopic</Label>
                  <Select id="filter-subtopic" value={subtopic} onChange={(e) => setSubtopic(e.target.value)}>
                    <option value="all">All subtopics</option>
                    {subtopicOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-year">Examination year</Label>
                  <Select id="filter-year" value={year} onChange={(e) => setYear(e.target.value)}>
                    <option value="all">All years</option>
                    {QUESTION_YEARS.map((y) => (
                      <option key={y} value={String(y)}>
                        {y}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-paper">Paper</Label>
                  <Select id="filter-paper" value={paper} onChange={(e) => setPaper(e.target.value)}>
                    <option value="all">All papers</option>
                    <option value="Paper 1">Paper 1</option>
                    <option value="Paper 2">Paper 2</option>
                    <option value="Paper 3">Paper 3</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-type">Question type</Label>
                  <Select id="filter-type" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="all">All types</option>
                    {Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="filter-difficulty">Difficulty</Label>
                  <Select id="filter-difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                    <option value="all">All difficulties</option>
                    {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No questions match these filters"
              description="Try a different subject or topic, or clear your filters to see the full demo library."
              action={
                <button type="button" onClick={clearFilters} className={buttonStyles({ variant: "primary", size: "sm" })}>
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">{filtered.map(renderQuestionCard)}</div>
          )}
        </div>
      ) : null}

      {tab === "saved" ? (
        <div className="space-y-4">
          {savedList.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved questions yet"
              description="Use the bookmark button on any question to keep it here for later."
              action={
                <button
                  type="button"
                  onClick={() => setTab("library")}
                  className={buttonStyles({ variant: "primary", size: "sm" })}
                >
                  Browse the question library
                </button>
              }
            />
          ) : (
            <>
              <p className="text-[13px] text-muted">
                {savedList.length} {savedList.length === 1 ? "question" : "questions"} marked for later.
              </p>
              <div className="grid gap-3 xl:grid-cols-2">{savedList.map(renderQuestionCard)}</div>
            </>
          )}
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Attempted" value={String(stats.attempted)} hint="Questions opened and worked on" />
            <StatTile label="Completed" value={String(stats.completed)} hint="Self-assessed answers saved" />
            <StatTile
              label="Accuracy"
              value={stats.accuracy === null ? "—" : `${stats.accuracy}%`}
              hint={
                stats.marksAvailable > 0
                  ? `${stats.marksAwarded}/${stats.marksAvailable} marks self-awarded`
                  : "No marked answers yet"
              }
            />
            <StatTile label="Topics practised" value={String(stats.topicsPracticed)} hint={`${stats.savedCount} saved for later`} />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Accuracy by subject</CardTitle>
                  <p className="mt-1 text-[13px] text-muted">Based on your self-assessed completed answers.</p>
                </div>
              </CardHeader>
              <CardContent>
                {subjectAccuracy.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="No marked answers yet"
                    description="Complete a question and save your self-assessment to see accuracy here."
                    compact
                    action={
                      <Link href="/practice?view=library" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                        Find a question
                      </Link>
                    }
                  />
                ) : (
                  <ul className="space-y-3">
                    {subjectAccuracy.map((row) => (
                      <li key={row.subjectId}>
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="inline-block h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: getSubject(row.subjectId)?.color ?? "var(--accent)" }}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium text-foreground">{getSubjectName(row.subjectId)}</span>
                            <span className="shrink-0 text-[12px] text-muted">
                              {row.count} {row.count === 1 ? "question" : "questions"}
                            </span>
                          </span>
                          <span className="shrink-0 tabular-nums text-muted">{row.accuracy}%</span>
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
                  <CardTitle>Weak areas</CardTitle>
                  <p className="mt-1 text-[13px] text-muted">Topics where your self-assessed accuracy is below 70%.</p>
                </div>
              </CardHeader>
              <CardContent>
                {weakAreas.length === 0 ? (
                  <EmptyState
                    icon={Target}
                    title="No weak areas found"
                    description="Either you are doing well, or there is not enough marked work yet."
                    compact
                  />
                ) : (
                  <ul className="space-y-2.5">
                    {weakAreas.map((area) => (
                      <li key={area.topic.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-foreground">{area.topic.title}</p>
                          <p className="mt-0.5 text-[12px] text-muted">
                            {getSubjectName(area.subjectId)} · {area.accuracy}% · {area.count}{" "}
                            {area.count === 1 ? "question" : "questions"}
                          </p>
                        </div>
                        <Link
                          href={`/learn?tool=tutor&subject=${area.subjectId}&topic=${area.topic.id}`}
                          className={buttonStyles({ variant: "secondary", size: "sm" })}
                        >
                          Revise
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Recent attempts</CardTitle>
                <p className="mt-1 text-[13px] text-muted">Your latest practice activity.</p>
              </div>
            </CardHeader>
            <CardContent>
              {recentAttempts.length === 0 ? (
                <EmptyState
                  icon={SquarePen}
                  title="No practice history yet"
                  description="Open a question from the library and save your answer. Your attempts will appear here."
                  compact
                />
              ) : (
                <ul className="divide-y divide-border">
                  {recentAttempts.map((attempt) => {
                    const question = getPracticeQuestion(attempt.questionId);
                    if (!question) return null;
                    const subject = getSubject(question.subjectId);
                    return (
                      <li key={attempt.questionId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/practice/${question.id}`}
                            className="line-clamp-1 text-[13px] font-medium text-foreground hover:text-accent"
                          >
                            {question.prompt}
                          </Link>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                            <span>{subject?.shortName ?? "Subject"}</span>
                            <span aria-hidden="true">·</span>
                            <span>{question.subtopic}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatRelativeTime(attempt.updatedAt)}</span>
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {attempt.status === "completed" && typeof attempt.selfScore === "number" ? (
                            <Badge variant="success">
                              {attempt.selfScore}/{question.marks} marks
                            </Badge>
                          ) : attempt.savedForLater && !attempt.answer.trim() ? (
                            <Badge variant="accent">Saved for later</Badge>
                          ) : (
                            <Badge variant="warning">In progress</Badge>
                          )}
                          <Link href={`/practice/${question.id}`} className={buttonStyles({ variant: "ghost", size: "sm" })}>
                            Open
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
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
