import type {
  AppData,
  MasteryStatus,
  ProgressRecord,
  StudySession,
  StudyTask,
  SubjectLevel,
  Topic,
} from "@/types";
import { PRACTICE_QUESTIONS, getPracticeQuestion } from "@/lib/data/questions";
import { TOPICS, getSubject, getSubjectName, getTopic, getTopicsBySubject } from "@/lib/data/subjects";
import { addDays, average, formatDayShort, formatMinutes, parseISODate, todayISO, toISODate } from "@/lib/utils";

export interface TopicMasterySummary {
  topic: Topic;
  subjectId: string;
  latest: ProgressRecord;
  first: ProgressRecord;
  history: ProgressRecord[];
}

export function getSelectedSubjectIds(data: AppData): string[] {
  return data.profile.subjects.map((s) => s.subjectId);
}

export function getSubjectLevel(data: AppData, subjectId: string): SubjectLevel {
  return data.profile.subjects.find((s) => s.subjectId === subjectId)?.level ?? "SL";
}

export function masteryStatus(value: number): MasteryStatus {
  if (value >= 75) return "strong";
  if (value >= 50) return "partial";
  return "needs-revision";
}

export const MASTERY_LABELS: Record<MasteryStatus, string> = {
  strong: "Strong",
  partial: "Developing",
  "needs-revision": "Needs revision",
};

/** Latest (and first) mastery record per topic, ordered oldest → newest. */
export function getMasteryMap(data: AppData): Map<string, TopicMasterySummary> {
  const grouped = new Map<string, ProgressRecord[]>();
  for (const record of data.progress) {
    if (record.kind !== "mastery") continue;
    const list = grouped.get(record.topicId) ?? [];
    list.push(record);
    grouped.set(record.topicId, list);
  }
  const map = new Map<string, TopicMasterySummary>();
  grouped.forEach((records, topicId) => {
    const topic = getTopic(topicId);
    if (!topic) return;
    const sorted = [...records].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
    map.set(topicId, {
      topic,
      subjectId: topic.subjectId,
      latest: sorted[sorted.length - 1],
      first: sorted[0],
      history: sorted,
    });
  });
  return map;
}

export function getOverallMastery(data: AppData): number | null {
  const selected = new Set(getSelectedSubjectIds(data));
  const map = getMasteryMap(data);
  const values: number[] = [];
  map.forEach((entry) => {
    if (selected.has(entry.subjectId)) values.push(entry.latest.value);
  });
  const avg = average(values);
  return avg === null ? null : Math.round(avg);
}

export function getSubjectMastery(data: AppData, subjectId: string): number | null {
  const map = getMasteryMap(data);
  const values: number[] = [];
  map.forEach((entry) => {
    if (entry.subjectId === subjectId) values.push(entry.latest.value);
  });
  const avg = average(values);
  return avg === null ? null : Math.round(avg);
}

export interface WeakTopic {
  topic: Topic;
  subjectId: string;
  mastery: number;
}

export function getWeakTopics(data: AppData, threshold = 50): WeakTopic[] {
  const selected = new Set(getSelectedSubjectIds(data));
  const map = getMasteryMap(data);
  const weak: WeakTopic[] = [];
  map.forEach((entry) => {
    if (!selected.has(entry.subjectId)) return;
    if (entry.latest.value < threshold) {
      weak.push({ topic: entry.topic, subjectId: entry.subjectId, mastery: entry.latest.value });
    }
  });
  return weak.sort((a, b) => a.mastery - b.mastery);
}

export interface Improvement {
  topic: Topic;
  subjectId: string;
  from: number;
  to: number;
  delta: number;
}

export function getTopImprovements(data: AppData, limit = 4): Improvement[] {
  const selected = new Set(getSelectedSubjectIds(data));
  const map = getMasteryMap(data);
  const improvements: Improvement[] = [];
  map.forEach((entry) => {
    if (!selected.has(entry.subjectId)) return;
    const delta = entry.latest.value - entry.first.value;
    if (entry.history.length > 1 && delta > 0) {
      improvements.push({ topic: entry.topic, subjectId: entry.subjectId, from: entry.first.value, to: entry.latest.value, delta });
    }
  });
  return improvements.sort((a, b) => b.delta - a.delta).slice(0, limit);
}

/** Topics in selected subjects with no mastery record yet. */
export function getUnstartedTopics(data: AppData): Topic[] {
  const selected = getSelectedSubjectIds(data);
  const map = getMasteryMap(data);
  const topics: Topic[] = [];
  for (const subjectId of selected) {
    for (const topic of getTopicsBySubject(subjectId)) {
      if (!map.has(topic.id)) topics.push(topic);
    }
  }
  return topics;
}

// ---------------- Tasks ----------------

export function getIncompleteTasks(data: AppData): StudyTask[] {
  return data.tasks.filter((t) => !t.completed);
}

export function getUpcomingTasks(data: AppData, limit = 5): StudyTask[] {
  const today = todayISO();
  const priorityOrder = { high: 0, medium: 1, low: 2 } as const;
  return data.tasks
    .filter((t) => !t.completed && t.deadline >= today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, limit);
}

export function getOverdueTasks(data: AppData): StudyTask[] {
  const today = todayISO();
  return data.tasks
    .filter((t) => !t.completed && t.deadline < today)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}

export function getTasksDueToday(data: AppData): StudyTask[] {
  const today = todayISO();
  return data.tasks.filter((t) => t.deadline === today);
}

export function getTasksCompletedToday(data: AppData): number {
  const today = todayISO();
  return data.tasks.filter((t) => t.completed && t.completedAt && toISODate(new Date(t.completedAt)) === today).length;
}

export function getCompletedTaskCount(data: AppData): number {
  return data.tasks.filter((t) => t.completed).length;
}

// ---------------- Sessions ----------------

export function getTodaySessions(data: AppData): StudySession[] {
  const today = todayISO();
  return data.sessions.filter((s) => s.date === today);
}

export function getTodayCompletedMinutes(data: AppData): number {
  return getTodaySessions(data)
    .filter((s) => s.completed)
    .reduce((sum, s) => sum + s.minutes, 0);
}

export function getSessionsSorted(data: AppData): StudySession[] {
  return [...data.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function getCompletedSessions(data: AppData): StudySession[] {
  return data.sessions.filter((s) => s.completed);
}

export function getStudyMinutesTotal(data: AppData, days?: number): number {
  const sessions = getCompletedSessions(data);
  if (!days) return sessions.reduce((sum, s) => sum + s.minutes, 0);
  const cutoff = toISODate(addDays(parseISODate(todayISO()), -(days - 1)));
  return sessions.filter((s) => s.date >= cutoff).reduce((sum, s) => sum + s.minutes, 0);
}

export function getWeekStartISO(): string {
  const now = parseISODate(todayISO());
  const day = (now.getDay() + 6) % 7; // Monday = 0
  return toISODate(addDays(now, -day));
}

export function getStudyMinutesThisWeek(data: AppData): number {
  const start = getWeekStartISO();
  return getCompletedSessions(data)
    .filter((s) => s.date >= start)
    .reduce((sum, s) => sum + s.minutes, 0);
}

export interface StudyDay {
  date: string;
  label: string;
  minutes: number;
  isToday: boolean;
}

export function getStudyByDay(data: AppData, days = 14): StudyDay[] {
  const today = todayISO();
  const totals = new Map<string, number>();
  for (const s of getCompletedSessions(data)) {
    totals.set(s.date, (totals.get(s.date) ?? 0) + s.minutes);
  }
  const result: StudyDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = toISODate(addDays(parseISODate(today), -i));
    result.push({
      date,
      label: formatDayShort(parseISODate(date)),
      minutes: totals.get(date) ?? 0,
      isToday: date === today,
    });
  }
  return result;
}

/** Consecutive days with at least one completed study session (ending today or yesterday). */
export function getStudyStreak(data: AppData): number {
  const totals = new Set<string>();
  for (const s of getCompletedSessions(data)) {
    if (s.minutes > 0) totals.add(s.date);
  }
  let cursor = parseISODate(todayISO());
  // If nothing yet today, start from yesterday so the streak is not broken mid-day.
  if (!totals.has(toISODate(cursor))) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while (totals.has(toISODate(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

// ---------------- Practice ----------------

export interface PracticeStats {
  attempted: number;
  completed: number;
  accuracy: number | null;
  marksAwarded: number;
  marksAvailable: number;
  savedCount: number;
  topicsPracticed: number;
}

export function getPracticeStats(data: AppData): PracticeStats {
  let attempted = 0;
  let completed = 0;
  let marksAwarded = 0;
  let marksAvailable = 0;
  let savedCount = 0;
  const topics = new Set<string>();

  for (const attempt of Object.values(data.attempts)) {
    const question = getPracticeQuestion(attempt.questionId);
    const hasWork = attempt.answer.trim().length > 0 || attempt.status === "completed" || attempt.savedForLater;
    if (attempt.savedForLater) savedCount += 1;
    if (!hasWork) continue;
    attempted += 1;
    if (question) topics.add(question.topicId);
    if (attempt.status === "completed") {
      completed += 1;
      if (question && typeof attempt.selfScore === "number") {
        marksAwarded += attempt.selfScore;
        marksAvailable += question.marks;
      }
    }
  }

  return {
    attempted,
    completed,
    accuracy: marksAvailable > 0 ? Math.round((marksAwarded / marksAvailable) * 100) : null,
    marksAwarded,
    marksAvailable,
    savedCount,
    topicsPracticed: topics.size,
  };
}

export interface SubjectAccuracy {
  subjectId: string;
  accuracy: number;
  count: number;
  marksAwarded: number;
  marksAvailable: number;
}

export function getSubjectAccuracy(data: AppData): SubjectAccuracy[] {
  const grouped = new Map<string, { awarded: number; available: number; count: number }>();
  for (const attempt of Object.values(data.attempts)) {
    if (attempt.status !== "completed" || typeof attempt.selfScore !== "number") continue;
    const question = getPracticeQuestion(attempt.questionId);
    if (!question) continue;
    const entry = grouped.get(question.subjectId) ?? { awarded: 0, available: 0, count: 0 };
    entry.awarded += attempt.selfScore;
    entry.available += question.marks;
    entry.count += 1;
    grouped.set(question.subjectId, entry);
  }
  return Array.from(grouped.entries())
    .filter(([, v]) => v.available > 0)
    .map(([subjectId, v]) => ({
      subjectId,
      accuracy: Math.round((v.awarded / v.available) * 100),
      count: v.count,
      marksAwarded: v.awarded,
      marksAvailable: v.available,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);
}

export interface WeakArea {
  topic: Topic;
  subjectId: string;
  accuracy: number;
  count: number;
}

export function getWeakPracticeAreas(data: AppData): WeakArea[] {
  const grouped = new Map<string, { awarded: number; available: number; count: number }>();
  for (const attempt of Object.values(data.attempts)) {
    if (attempt.status !== "completed" || typeof attempt.selfScore !== "number") continue;
    const question = getPracticeQuestion(attempt.questionId);
    if (!question) continue;
    const entry = grouped.get(question.topicId) ?? { awarded: 0, available: 0, count: 0 };
    entry.awarded += attempt.selfScore;
    entry.available += question.marks;
    entry.count += 1;
    grouped.set(question.topicId, entry);
  }
  const areas: WeakArea[] = [];
  grouped.forEach((v, topicId) => {
    const topic = getTopic(topicId);
    if (!topic || v.available === 0) return;
    const accuracy = Math.round((v.awarded / v.available) * 100);
    if (accuracy < 70) {
      areas.push({ topic, subjectId: topic.subjectId, accuracy, count: v.count });
    }
  });
  return areas.sort((a, b) => a.accuracy - b.accuracy);
}

// ---------------- Continue learning ----------------

export interface ContinueItem {
  id: string;
  kind: "conversation" | "mindmap" | "practice" | "quiz" | "topic";
  title: string;
  subtitle: string;
  href: string;
  at: string;
  subjectId?: string;
}

export function getContinueItems(data: AppData, limit = 5): ContinueItem[] {
  const items: ContinueItem[] = [];

  for (const recent of data.recentTopics) {
    const topic = getTopic(recent.topicId);
    if (!topic) continue;
    items.push({
      id: `topic-${topic.id}`,
      kind: "topic",
      title: topic.title,
      subtitle: `Topic · ${getSubjectName(topic.subjectId)}`,
      href: `/learn?tool=tutor&subject=${topic.subjectId}&topic=${topic.id}`,
      at: recent.openedAt,
      subjectId: topic.subjectId,
    });
  }

  for (const conv of data.conversations) {
    items.push({
      id: `conv-${conv.id}`,
      kind: "conversation",
      title: conv.title,
      subtitle: `Tutor conversation · ${getSubjectName(conv.subjectId)}`,
      href: `/learn?tool=tutor&conversation=${conv.id}`,
      at: conv.updatedAt,
      subjectId: conv.subjectId,
    });
  }

  for (const map of data.mindmaps) {
    items.push({
      id: `map-${map.id}`,
      kind: "mindmap",
      title: map.title,
      subtitle: `Mind map · ${getSubjectName(map.subjectId)}`,
      href: `/learn?tool=mindmap&map=${map.id}`,
      at: map.updatedAt,
      subjectId: map.subjectId,
    });
  }

  for (const attempt of Object.values(data.attempts)) {
    if (!attempt.answer.trim() && !attempt.savedForLater) continue;
    const question = getPracticeQuestion(attempt.questionId);
    if (!question) continue;
    items.push({
      id: `attempt-${attempt.questionId}`,
      kind: "practice",
      title: question.subtopic,
      subtitle: `Practice question · ${attempt.status === "completed" ? "Completed" : "In progress"}`,
      href: `/practice/${question.id}`,
      at: attempt.updatedAt,
      subjectId: question.subjectId,
    });
  }

  for (const quiz of data.quizzes) {
    if (!quiz.completedAt) continue;
    items.push({
      id: `quiz-${quiz.id}`,
      kind: "quiz",
      title: quiz.title,
      subtitle: `Quiz · ${quiz.score ? `${quiz.score.correct}/${quiz.score.total} correct` : "Completed"}`,
      href: `/learn?tool=quiz&quiz=${quiz.id}`,
      at: quiz.completedAt,
      subjectId: quiz.subjectId,
    });
  }

  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

// ---------------- Formatting helpers ----------------

export function describeStudyMinutes(minutes: number): string {
  return formatMinutes(minutes);
}

export function getDemoQuestionCount(): number {
  return PRACTICE_QUESTIONS.length;
}

export function subjectExists(subjectId: string): boolean {
  return Boolean(getSubject(subjectId));
}

export function getProgressForSubject(data: AppData, subjectId: string): TopicMasterySummary[] {
  const map = getMasteryMap(data);
  const result: TopicMasterySummary[] = [];
  for (const topic of getTopicsBySubject(subjectId)) {
    const entry = map.get(topic.id);
    if (entry) result.push(entry);
  }
  return result.sort((a, b) => a.latest.value - b.latest.value);
}

export function getTopicCount(): number {
  return TOPICS.length;
}
