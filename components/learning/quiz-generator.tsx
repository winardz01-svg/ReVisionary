"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Library,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import type { Difficulty, PracticeQuestion, Quiz, QuizQuestion } from "@/types";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { QuizResult } from "@/lib/ai/types";
import { PRACTICE_QUESTIONS } from "@/lib/data/questions";
import { getSubject, getSubjectName, getTopic } from "@/lib/data/subjects";
import { cn, formatRelativeTime, todayISO, uid } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Label, Segmented, Select, Textarea } from "@/components/ui/form";
import { ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

type QuizFormat = "mixed" | "multiple-choice" | "short-answer";

function computeScore(
  quiz: Quiz,
  answers: Record<string, string>,
  shortMarks: Record<string, boolean> | undefined,
): { correct: number; total: number } {
  let correct = 0;
  for (const question of quiz.questions) {
    if (question.type === "multiple-choice") {
      const value = answers[question.id];
      if (value !== undefined && value !== "" && Number(value) === question.correctIndex) correct += 1;
    } else if (shortMarks?.[question.id]) {
      correct += 1;
    }
  }
  return { correct, total: quiz.questions.length };
}

export function QuizGenerator({
  subjectId,
  topicId,
  initialQuizId,
}: {
  subjectId: string;
  topicId: string;
  initialQuizId?: string | null;
}) {
  const { data, saveQuiz, addSession } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [count, setCount] = useState(5);
  const [format, setFormat] = useState<QuizFormat>("mixed");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const recentQuizzes = useMemo(
    () =>
      [...data.quizzes].sort((a, b) =>
        (b.completedAt ?? b.createdAt).localeCompare(a.completedAt ?? a.createdAt),
      ),
    [data.quizzes],
  );

  const loadQuiz = (target: Quiz) => {
    setQuiz(target);
    setAnswers(target.answers ?? {});
    setSubmitted(Boolean(target.completedAt));
    setCurrentIndex(0);
    setError(null);
  };

  const openedInitialRef = useRef(false);
  useEffect(() => {
    if (openedInitialRef.current || !initialQuizId) return;
    const found = data.quizzes.find((q) => q.id === initialQuizId);
    if (found) {
      openedInitialRef.current = true;
      loadQuiz(found);
    }
  }, [initialQuizId, data.quizzes]);

  const startQuiz = (newQuiz: Quiz) => {
    setQuiz(newQuiz);
    setAnswers({});
    setSubmitted(false);
    setCurrentIndex(0);
    setError(null);
  };

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  const handleAiGenerate = async () => {
    setGenerating(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<QuizResult>({
      task: "quiz",
      subject: subject?.name ?? "General",
      topic: topic?.title,
      difficulty,
      count,
      format,
    });
    setGenerating(false);
    if (res.ok) {
      const newQuiz: Quiz = {
        id: uid("quiz"),
        title: `${topic?.title ?? subject?.name ?? "Study"} quiz`,
        subjectId,
        topicId: topicId || undefined,
        difficulty,
        format,
        questionCount: res.result.questions.length,
        questions: res.result.questions,
        source: "ai",
        createdAt: new Date().toISOString(),
      };
      saveQuiz(newQuiz);
      startQuiz(newQuiz);
      toast({
        title: "Quiz generated",
        description: `${res.result.questions.length} questions ready. Answer them and submit.`,
        variant: "success",
      });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const handleBank = () => {
    const accepts = (q: PracticeQuestion) =>
      format === "mixed"
        ? true
        : format === "multiple-choice"
          ? q.type === "multiple-choice" && Boolean(q.options) && typeof q.answerIndex === "number"
          : q.type !== "multiple-choice";

    const subjectPool = PRACTICE_QUESTIONS.filter((q) => q.subjectId === subjectId && accepts(q));
    const topicPool = topicId ? subjectPool.filter((q) => q.topicId === topicId) : [];
    const pool =
      topicPool.length >= Math.min(2, count)
        ? topicPool
        : subjectPool.length > 0
          ? subjectPool
          : PRACTICE_QUESTIONS.filter(accepts);

    if (pool.length === 0) {
      toast({
        title: "No demo questions match",
        description: "Try another subject, topic or format, or connect AI to generate new questions.",
        variant: "error",
      });
      return;
    }

    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    const questions: QuizQuestion[] = picked.map((q, index) => {
      if (q.type === "multiple-choice" && q.options && typeof q.answerIndex === "number") {
        return {
          id: `bank_${q.id}_${index}`,
          type: "multiple-choice",
          prompt: q.prompt,
          options: q.options,
          correctIndex: q.answerIndex,
          explanation: `Why: ${q.modelAnswer}`,
        };
      }
      return {
        id: `bank_${q.id}_${index}`,
        type: "short-answer",
        prompt: q.prompt,
        modelAnswer: q.modelAnswer,
        explanation: q.syllabusRefs[0],
      };
    });

    const newQuiz: Quiz = {
      id: uid("quiz"),
      title: `${topic?.title ?? subject?.name ?? "Practice"} quick check`,
      subjectId,
      topicId: topicId || undefined,
      difficulty,
      format,
      questionCount: questions.length,
      questions,
      source: "demo-bank",
      createdAt: new Date().toISOString(),
    };
    saveQuiz(newQuiz);
    startQuiz(newQuiz);
    if (picked.length < count) {
      toast({
        title: `Built a ${picked.length}-question quiz`,
        description: "The demo bank has no more matching questions for this selection.",
        variant: "info",
      });
    } else {
      toast({ title: "Quiz ready", description: "Answer the questions, then submit to see your score.", variant: "success" });
    }
  };

  const handleSubmit = () => {
    if (!quiz) return;
    const initialMarks: Record<string, boolean> = {};
    quiz.questions.forEach((q) => {
      if (q.type === "short-answer") initialMarks[q.id] = false;
    });
    const score = computeScore(quiz, answers, initialMarks);
    const completed: Quiz = {
      ...quiz,
      completedAt: new Date().toISOString(),
      answers,
      shortAnswerMarks: initialMarks,
      score,
    };
    setQuiz(completed);
    saveQuiz(completed);
    setSubmitted(true);
    addSession({
      subjectId: quiz.subjectId,
      topicId: quiz.topicId,
      tool: "quiz",
      title: `Quiz: ${quiz.title}`,
      minutes: Math.max(5, quiz.questions.length * 2),
      date: todayISO(),
      completed: true,
      source: "live",
    });
    toast({
      title: "Quiz submitted",
      description: `Multiple-choice score: ${score.correct}. Self-mark any short answers below.`,
      variant: "success",
    });
  };

  const toggleShortMark = (questionId: string) => {
    if (!quiz) return;
    const marks = { ...(quiz.shortAnswerMarks ?? {}), [questionId]: !(quiz.shortAnswerMarks ?? {})[questionId] };
    const score = computeScore(quiz, answers, marks);
    const updated: Quiz = { ...quiz, shortAnswerMarks: marks, score };
    setQuiz(updated);
    saveQuiz(updated);
  };

  const resetToConfig = () => {
    setQuiz(null);
    setSubmitted(false);
    setAnswers({});
    setCurrentIndex(0);
    setError(null);
  };

  const retake = () => {
    if (!quiz) return;
    setQuiz({
      ...quiz,
      completedAt: undefined,
      answers: undefined,
      shortAnswerMarks: undefined,
      score: undefined,
    });
    setAnswers({});
    setSubmitted(false);
    setCurrentIndex(0);
  };

  const activeQuestion = quiz ? quiz.questions[currentIndex] : undefined;
  const answeredCount = quiz
    ? quiz.questions.filter((q) => (answers[q.id] ?? "").trim() !== "").length
    : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="min-w-0 space-y-5">
        {generating ? (
          <Card>
            <CardHeader>
              <CardTitle>Creating your quiz…</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3" aria-busy="true">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-1/2 rounded-lg" />
            </CardContent>
          </Card>
        ) : !quiz ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Generate a quiz</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">
                  {subject?.name ?? "Subject"}
                  {topic ? ` · ${topic.title}` : " · All topics"}. Choose your options, then generate with AI or build
                  from the demo question bank.
                </p>
              </div>
              <Badge variant="neutral">Quiz generator</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Difficulty</Label>
                  <Segmented
                    options={[
                      { value: "easy", label: "Easy" },
                      { value: "medium", label: "Medium" },
                      { value: "hard", label: "Hard" },
                    ]}
                    value={difficulty}
                    onChange={setDifficulty}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="quiz-count">Number of questions</Label>
                  <Select id="quiz-count" value={String(count)} onChange={(e) => setCount(Number(e.target.value))}>
                    {[3, 5, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} questions
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Question format</Label>
                <Segmented
                  options={[
                    { value: "mixed", label: "Mixed" },
                    { value: "multiple-choice", label: "Multiple choice" },
                    { value: "short-answer", label: "Short answer" },
                  ]}
                  value={format}
                  onChange={setFormat}
                />
              </div>

              {showSetup ? <AiSetupNotice feature="AI quiz generation" compact /> : null}
              {error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button onClick={handleAiGenerate} disabled={generating}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Generate with AI
                </Button>
                <Button variant="secondary" onClick={handleBank}>
                  <Library className="h-4 w-4" aria-hidden="true" />
                  Use demo question bank
                </Button>
              </div>
              <p className="text-[12px] leading-snug text-muted">
                The demo bank uses the original Revisionary practice questions. Short answers are self-marked against a
                model answer.
              </p>
            </CardContent>
          </Card>
        ) : submitted ? (
          <Card>
            <CardHeader>
              <div className="min-w-0">
                <CardTitle className="truncate">{quiz.title}</CardTitle>
                <p className="mt-1 text-[12px] text-muted">
                  {getSubjectName(quiz.subjectId)} · {quiz.questionCount} questions ·{" "}
                  {quiz.source === "ai" ? "AI generated" : "Demo question bank"}
                </p>
              </div>
              <Badge variant={quiz.source === "ai" ? "accent" : "neutral"}>
                {quiz.source === "ai" ? "AI generated" : "Demo bank"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center gap-5 rounded-lg border border-border bg-surface-2/70 p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Score</p>
                  <p className="mt-1 font-display text-3xl leading-none text-foreground">
                    {quiz.score?.correct ?? 0}
                    <span className="text-lg text-muted"> / {quiz.score?.total ?? quiz.questions.length}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Accuracy</p>
                  <p className="mt-1 font-display text-3xl leading-none text-foreground">
                    {quiz.score && quiz.score.total > 0
                      ? `${Math.round((quiz.score.correct / quiz.score.total) * 100)}%`
                      : "—"}
                  </p>
                </div>
                <div className="ml-auto flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={retake}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retake
                  </Button>
                  <Button size="sm" onClick={resetToConfig}>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    New quiz
                  </Button>
                </div>
              </div>

              <ul className="space-y-3">
                {quiz.questions.map((question, index) => {
                  const your = answers[question.id] ?? "";
                  const isCorrect =
                    question.type === "multiple-choice"
                      ? your !== "" && Number(your) === question.correctIndex
                      : Boolean(quiz.shortAnswerMarks?.[question.id]);
                  const yourLabel =
                    question.type === "multiple-choice" && your !== "" && question.options
                      ? `${String.fromCharCode(65 + Number(your))} — ${question.options[Number(your)]}`
                      : your || "Not answered";
                  return (
                    <li key={question.id} className="rounded-lg border border-border p-4">
                      <div className="flex items-start gap-2.5">
                        {isCorrect ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        ) : (
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium leading-snug text-foreground">
                            <span className="text-muted">{index + 1}.</span> {question.prompt}
                          </p>
                          <p className="mt-1.5 text-[13px] leading-snug text-muted">
                            Your answer: <span className="text-foreground">{yourLabel}</span>
                          </p>
                          {question.type === "multiple-choice" &&
                          question.options &&
                          typeof question.correctIndex === "number" ? (
                            <p className="mt-1 text-[13px] leading-snug text-muted">
                              Correct answer:{" "}
                              <span className="text-foreground">
                                {String.fromCharCode(65 + question.correctIndex)} — {question.options[question.correctIndex]}
                              </span>
                            </p>
                          ) : null}
                          {question.type === "short-answer" && question.modelAnswer ? (
                            <div className="mt-2 rounded-md border border-border bg-surface-2/70 px-3 py-2">
                              <span className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                                Model answer
                              </span>
                              <p className="mt-1 text-[13px] leading-relaxed text-foreground">{question.modelAnswer}</p>
                            </div>
                          ) : null}
                          {question.explanation ? (
                            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{question.explanation}</p>
                          ) : null}
                          {question.type === "short-answer" ? (
                            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[12px] font-medium text-foreground">
                              <input
                                type="checkbox"
                                checked={Boolean(quiz.shortAnswerMarks?.[question.id])}
                                onChange={() => toggleShortMark(question.id)}
                                className="h-4 w-4 accent-[var(--accent)]"
                              />
                              My answer matches the model answer (count as correct)
                            </label>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="text-[11px] leading-snug text-muted">
                Multiple-choice questions are marked automatically. Short answers are self-marked.
              </p>
            </CardContent>
          </Card>
        ) : activeQuestion ? (
          <Card>
            <CardHeader className="flex-col items-stretch gap-3 border-b border-border pb-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="truncate">{quiz?.title}</CardTitle>
                  <p className="mt-1 text-[12px] text-muted">
                    {getSubjectName(quiz?.subjectId)} · {quiz?.questionCount} questions ·{" "}
                    {quiz?.source === "ai" ? "AI generated" : "Demo question bank"}
                  </p>
                </div>
                <Badge variant={quiz?.source === "ai" ? "accent" : "neutral"}>
                  {quiz?.source === "ai" ? "AI generated" : "Demo bank"}
                </Badge>
              </div>
              <div>
                <div className="flex items-center justify-between text-[12px] text-muted">
                  <span>
                    Question {currentIndex + 1} of {quiz?.questions.length}
                  </span>
                  <span>{answeredCount} answered</span>
                </div>
                <ProgressBar
                  value={quiz ? (currentIndex / quiz.questions.length) * 100 : 0}
                  size="sm"
                  className="mt-1.5"
                  label="Quiz progress"
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Badge variant="neutral">
                {activeQuestion.type === "multiple-choice" ? "Multiple choice" : "Short answer"}
              </Badge>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-foreground">{activeQuestion.prompt}</p>

              {activeQuestion.type === "multiple-choice" && activeQuestion.options ? (
                <div className="space-y-2" role="radiogroup" aria-label="Answer options">
                  {activeQuestion.options.map((option, optionIndex) => {
                    const selected = answers[activeQuestion.id] === String(optionIndex);
                    return (
                      <button
                        key={optionIndex}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [activeQuestion.id]: String(optionIndex) }))
                        }
                        className={cn(
                          "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selected
                            ? "border-accent bg-accent-soft"
                            : "border-border bg-surface hover:bg-surface-2",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                            selected
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border-strong text-muted",
                          )}
                        >
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        <span className="text-foreground">{option}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Textarea
                  value={answers[activeQuestion.id] ?? ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [activeQuestion.id]: e.target.value }))}
                  rows={5}
                  placeholder="Write your answer…"
                  aria-label="Your answer"
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </Button>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={resetToConfig}>
                    Exit quiz
                  </Button>
                  {quiz && currentIndex === quiz.questions.length - 1 ? (
                    <Button size="sm" onClick={handleSubmit}>
                      Submit quiz
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() =>
                        setCurrentIndex((i) => Math.min((quiz?.questions.length ?? 1) - 1, i + 1))
                      }
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
              {answeredCount < (quiz?.questions.length ?? 0) && currentIndex === (quiz?.questions.length ?? 1) - 1 ? (
                <p className="text-[12px] leading-snug text-muted">
                  {quiz ? quiz.questions.length - answeredCount : 0} question(s) are still unanswered. Unanswered
                  questions count as incorrect.
                </p>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Recent quizzes */}
      <Card className="h-fit">
        <CardHeader>
          <div>
            <CardTitle>Recent quizzes</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">Saved on this device.</p>
          </div>
          {quiz ? (
            <Button variant="ghost" size="sm" onClick={resetToConfig}>
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              New
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          {recentQuizzes.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="No quizzes yet"
              description="Generate one with AI or build one from the demo question bank."
              compact
            />
          ) : (
            <ul className="space-y-1.5">
              {recentQuizzes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => loadQuiz(item)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer",
                      quiz?.id === item.id ? "border-accent/50 bg-accent-soft/50" : "border-border hover:bg-surface-2",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-foreground">{item.title}</span>
                      <span className="mt-0.5 block truncate text-[12px] text-muted">
                        {getSubjectName(item.subjectId)} ·{" "}
                        {item.source === "ai" ? "AI" : "Demo bank"} ·{" "}
                        {formatRelativeTime(item.completedAt ?? item.createdAt)}
                      </span>
                    </span>
                    {item.score ? (
                      <Badge variant={item.score.correct / Math.max(1, item.score.total) >= 0.7 ? "success" : "warning"}>
                        {item.score.correct}/{item.score.total}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">New</Badge>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
