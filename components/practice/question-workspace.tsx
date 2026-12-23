"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  Lock,
  Save,
  Sparkles,
} from "lucide-react";
import type { AiFeedback, PracticeQuestion, Stimulus } from "@/types";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { FeedbackResult } from "@/lib/ai/types";
import {
  DIFFICULTY_LABELS,
  PRACTICE_QUESTIONS,
  QUESTION_TYPE_LABELS,
  getPracticeQuestion,
  getQuestionIndex,
} from "@/lib/data/questions";
import { getSubject, getTopic } from "@/lib/data/subjects";
import { cn, formatRelativeTime, wordCount } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

export function QuestionWorkspace({ questionId }: { questionId: string }) {
  const question = getPracticeQuestion(questionId);
  if (!question) {
    return (
      <EmptyState
        icon={Lock}
        title="Question not found"
        description="This question does not exist in the demo library."
        action={
          <Link href="/practice" className={buttonStyles({ variant: "primary", size: "sm" })}>
            Back to the library
          </Link>
        }
      />
    );
  }
  return <WorkspaceInner key={question.id} question={question} />;
}

function WorkspaceInner({ question }: { question: PracticeQuestion }) {
  const { data, saveAnswer, toggleSaved, completeAttempt, setAiFeedback, recordTopicOpen } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();

  const attempt = data.attempts[question.id];
  const subject = getSubject(question.subjectId);
  const topic = getTopic(question.topicId);
  const index = getQuestionIndex(question.id);
  const prevQuestion = index > 0 ? PRACTICE_QUESTIONS[index - 1] : undefined;
  const nextQuestion = index >= 0 && index < PRACTICE_QUESTIONS.length - 1 ? PRACTICE_QUESTIONS[index + 1] : undefined;

  const [answer, setAnswer] = useState(attempt?.answer ?? "");
  const [markSchemeOpen, setMarkSchemeOpen] = useState(attempt?.status === "completed");
  const [selectedPointIds, setSelectedPointIds] = useState<string[]>([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  const completed = attempt?.status === "completed";
  const saved = Boolean(attempt?.savedForLater);
  const dirty = answer !== (attempt?.answer ?? "");

  useEffect(() => {
    recordTopicOpen(question.subjectId, question.topicId);
  }, [question.subjectId, question.topicId, recordTopicOpen]);

  const selectedMarks = useMemo(
    () =>
      question.markScheme
        .filter((p) => selectedPointIds.includes(p.id))
        .reduce((sum, p) => sum + p.marks, 0),
    [question.markScheme, selectedPointIds],
  );

  const handleSave = () => {
    saveAnswer(question.id, answer);
    toast({ title: "Answer saved", description: "Your draft is stored in this workspace.", variant: "success" });
  };

  const handleBlur = () => {
    if (dirty) saveAnswer(question.id, answer);
  };

  const handleSavedToggle = () => {
    toggleSaved(question.id);
    toast({
      title: saved ? "Removed from saved questions" : "Marked for later",
      description: saved ? undefined : "Find it under Saved in the practice library.",
      variant: saved ? "default" : "success",
    });
  };

  const handleReveal = () => {
    setMarkSchemeOpen(true);
    if (answer.trim().length === 0) {
      toast({
        title: "Mark scheme revealed",
        description: "Tip: write an attempt first so you can check it against the scheme.",
        variant: "info",
      });
    }
  };

  const handleSelfAssess = () => {
    if (answer.trim().length === 0) {
      toast({
        title: "Write an answer first",
        description: "Add your answer before you save a self-assessment.",
        variant: "error",
      });
      return;
    }
    completeAttempt(question.id, selectedMarks, Math.max(5, question.marks * 4));
    toast({
      title: "Self-assessment saved",
      description: `${selectedMarks} of ${question.marks} marks recorded. Topic mastery updated.`,
      variant: "success",
    });
  };

  const handleAiFeedback = async () => {
    if (answer.trim().length < 10) {
      toast({
        title: "Write a longer answer first",
        description: "Add at least one sentence before you ask for examiner feedback.",
        variant: "error",
      });
      return;
    }
    saveAnswer(question.id, answer);
    setFeedbackLoading(true);
    setFeedbackError(null);
    setNotConfigured(false);
    const res = await callAiTask<FeedbackResult>({
      task: "feedback",
      subject: subject?.name ?? "Subject",
      level: question.level,
      prompt: question.prompt,
      marks: question.marks,
      markScheme: question.markScheme.map((p) => ({ text: p.text, marks: p.marks })),
      modelAnswer: question.modelAnswer,
      studentAnswer: answer,
    });
    setFeedbackLoading(false);
    if (res.ok) {
      const feedback: AiFeedback = {
        ...res.result,
        generatedAt: new Date().toISOString(),
        model: res.model,
      };
      setAiFeedback(question.id, feedback);
      toast({ title: "Feedback ready", description: "Review the suggested marks and next steps.", variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setFeedbackError(res.message);
    }
  };

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Past-paper library
        </Link>
        <div className="flex items-center gap-2">
          {prevQuestion ? (
            <Link href={`/practice/${prevQuestion.id}`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Previous
            </Link>
          ) : null}
          {nextQuestion ? (
            <Link href={`/practice/${nextQuestion.id}`} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          {/* Question */}
          <Card>
            <CardHeader className="flex-col items-start gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                    aria-hidden="true"
                  />
                  {subject?.name ?? "Subject"}
                </span>
                <Badge variant="outline">{question.level}</Badge>
                <Badge variant="neutral">{DIFFICULTY_LABELS[question.difficulty]}</Badge>
                <Badge variant="neutral">Original demo question</Badge>
                {completed ? <Badge variant="success">Completed</Badge> : null}
              </div>
              <div>
                <CardTitle className="font-display text-[22px] leading-tight">{question.subtopic}</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">
                  {topic?.code ? `${topic.code} · ${topic.title}` : "Topic"} · {question.paper} · {question.session}{" "}
                  {question.year} · {question.questionNumber} · {QUESTION_TYPE_LABELS[question.type]}
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {question.stimulus ? <StimulusBlock stimulus={question.stimulus} /> : null}
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-foreground">{question.prompt}</p>
              {question.options ? (
                <ul className="space-y-2">
                  {question.options.map((option, optionIndex) => (
                    <li
                      key={optionIndex}
                      className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-2/60 px-3 py-2.5 text-sm text-foreground"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-[11px] font-semibold text-muted">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3.5 text-[13px] text-muted">
                <span className="font-semibold text-foreground">[{question.marks} marks]</span>
                <span className="ml-auto text-[12px]">Source: original Revisionary demo content</span>
              </div>
            </CardContent>
          </Card>

          {/* Answer */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Your answer</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">
                  Write your response, then check it against the mark scheme.
                </p>
              </div>
              {completed ? (
                <Badge variant="success">Completed</Badge>
              ) : attempt?.answer.trim() ? (
                <Badge variant="neutral">Draft saved</Badge>
              ) : (
                <Badge variant="neutral">Not started</Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onBlur={handleBlur}
                rows={10}
                placeholder="Write your answer here. Use the command terms in the question to guide your structure."
                aria-label="Your answer"
                className="min-h-[200px]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={handleSave} disabled={!dirty}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save answer
                </Button>
                <Button variant="secondary" onClick={handleSavedToggle} aria-pressed={saved}>
                  {saved ? (
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                  {saved ? "Saved for later" : "Mark for later"}
                </Button>
                <span className="ml-auto text-[12px] text-muted">
                  {wordCount(answer)} words
                  {attempt && !dirty ? ` · saved ${formatRelativeTime(attempt.updatedAt)}` : ""}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Mark scheme */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Mark scheme</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">Self-mark your answer point by point.</p>
              </div>
              {markSchemeOpen ? <Badge variant="accent">Revealed</Badge> : <Badge variant="neutral">Hidden</Badge>}
            </CardHeader>
            <CardContent>
              {!markSchemeOpen ? (
                <EmptyState
                  icon={Lock}
                  title="Try the question first"
                  description="Reveal the mark scheme after you write an attempt. You can then tick the points you included and save a self-assessment."
                  compact
                  action={
                    <Button onClick={handleReveal}>
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      Reveal mark scheme
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-4">
                  <ul className="space-y-2">
                    {question.markScheme.map((point) => {
                      const checked = selectedPointIds.includes(point.id);
                      return (
                        <li key={point.id}>
                          <label
                            className={cn(
                              "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                              checked
                                ? "border-accent/50 bg-accent-soft/60"
                                : "border-border bg-surface hover:bg-surface-2",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setSelectedPointIds((prev) =>
                                  prev.includes(point.id)
                                    ? prev.filter((id) => id !== point.id)
                                    : [...prev, point.id],
                                )
                              }
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                            />
                            <span className="min-w-0 flex-1 text-[13px] leading-relaxed text-foreground">
                              {point.text}
                            </span>
                            <Badge variant={checked ? "accent" : "neutral"} className="shrink-0">
                              {point.marks} {point.marks === 1 ? "mark" : "marks"}
                            </Badge>
                          </label>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="rounded-lg border border-border bg-surface-2/70 p-4">
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Model answer</h4>
                    <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground">
                      {question.modelAnswer}
                    </p>
                  </div>

                  {question.syllabusRefs.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] text-muted">Syllabus links:</span>
                      {question.syllabusRefs.map((ref) => (
                        <Badge key={ref} variant="neutral">
                          {ref}
                        </Badge>
                      ))}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <div>
                      <p className="text-[13px] text-muted">Tick the points you included. Your self-assessment:</p>
                      <p className="mt-1 font-display text-2xl leading-none text-foreground">
                        {selectedMarks} <span className="text-base text-muted">/ {question.marks}</span>
                      </p>
                      {completed && typeof attempt?.selfScore === "number" && selectedPointIds.length === 0 ? (
                        <p className="mt-1 text-[12px] text-muted">
                          Saved earlier: {attempt.selfScore}/{question.marks}
                        </p>
                      ) : null}
                    </div>
                    <Button onClick={handleSelfAssess} disabled={answer.trim().length === 0}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Save self-assessment
                    </Button>
                  </div>
                  <p className="text-[12px] leading-snug text-muted">
                    Self-assessment is your own judgement against the mark scheme. It is not an official IB mark.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="min-w-0 space-y-5">
          {/* AI examiner */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>AI examiner</CardTitle>
                <p className="mt-1 text-[13px] leading-snug text-muted">
                  Formative feedback on your answer. Not an official IB grade.
                </p>
              </div>
              <Badge variant={aiStatus?.configured ? "success" : "warning"}>
                {aiStatus === null ? "Checking…" : aiStatus.configured ? "Connected" : "Not connected"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {attempt?.aiFeedback ? (
                <FeedbackCard feedback={attempt.aiFeedback} />
              ) : (
                <p className="text-[13px] leading-relaxed text-muted">
                  Submit your answer to get suggested marks, missing points and topics to revisit. The examiner compares
                  your answer with the mark scheme for this question.
                </p>
              )}

              {showSetup ? <AiSetupNotice feature="the AI examiner" compact /> : null}
              {feedbackError ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                  {feedbackError}
                </div>
              ) : null}

              {feedbackLoading ? (
                <div className="space-y-2.5" aria-busy="true" aria-label="Creating feedback">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : null}

              <Button
                onClick={handleAiFeedback}
                disabled={feedbackLoading || answer.trim().length < 10}
                className="w-full"
                variant={attempt?.aiFeedback ? "secondary" : "primary"}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {feedbackLoading ? "Checking your answer…" : attempt?.aiFeedback ? "Get fresh feedback" : "Get AI feedback"}
              </Button>
              {answer.trim().length < 10 ? (
                <p className="text-[12px] leading-snug text-muted">Write your answer first. It must be at least one sentence.</p>
              ) : null}
              <p className="border-t border-border pt-3 text-[11px] leading-snug text-muted">
                AI feedback is a study aid and can be wrong. Always compare it with your teacher and the official mark
                scheme.
              </p>
            </CardContent>
          </Card>

          {/* Question details */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Question details</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2.5 text-[13px]">
                <DetailRow label="Subject" value={subject?.name ?? "Unknown"} />
                <DetailRow label="Topic" value={topic ? `${topic.code ? `${topic.code} · ` : ""}${topic.title}` : "General"} />
                <DetailRow label="Subtopic" value={question.subtopic} />
                <DetailRow label="Level" value={question.level} />
                <DetailRow label="Paper" value={`${question.paper} · ${question.session} ${question.year}`} />
                <DetailRow label="Question type" value={QUESTION_TYPE_LABELS[question.type]} />
                <DetailRow label="Marks" value={String(question.marks)} />
                <DetailRow label="Source" value="Original Revisionary demo content" />
              </dl>
              <p className="mt-4 border-t border-border pt-3 text-[12px] leading-snug text-muted">
                This is not an official IB past-paper question. The library is ready for licensed or student-uploaded
                questions in a future release.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StimulusBlock({ stimulus }: { stimulus: Stimulus }) {
  if (stimulus.kind === "table") {
    return (
      <div className="space-y-1.5">
        {stimulus.title ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{stimulus.title}</p>
        ) : null}
        <div className="overflow-x-auto rev-scroll rounded-lg border border-border">
          <table className="w-full min-w-[320px] border-collapse text-left text-[13px]">
            <thead className="bg-surface-2">
              <tr>
                {stimulus.columns.map((col) => (
                  <th key={col} className="border-b border-border px-3 py-2 font-semibold text-foreground">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stimulus.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-border last:border-b-0">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-3 py-2 text-foreground">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  return (
    <blockquote className="rounded-lg border-l-[3px] border-accent bg-surface-2/70 px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
        {stimulus.title ?? (stimulus.kind === "diagram" ? "Diagram" : "Extract")}
      </p>
      <p className="mt-1.5 whitespace-pre-line font-display text-[15px] leading-relaxed text-foreground">
        {stimulus.body}
      </p>
    </blockquote>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-medium text-foreground">{value}</dd>
    </div>
  );
}

function FeedbackCard({ feedback }: { feedback: AiFeedback }) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-surface-2/70 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Suggested marks</p>
            <p className="mt-1 font-display text-3xl leading-none text-foreground">
              {feedback.suggestedMarks}
              <span className="text-lg text-muted"> / {feedback.totalMarks}</span>
            </p>
          </div>
          <Badge variant="warning">Formative feedback</Badge>
        </div>
        {feedback.summary ? (
          <p className="mt-3 text-[13px] leading-relaxed text-foreground">{feedback.summary}</p>
        ) : null}
      </div>

      {feedback.points.length > 0 ? (
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Mark scheme check</h4>
          <ul className="mt-2 space-y-2">
            {feedback.points.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] leading-relaxed">
                {point.awarded ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                )}
                <span className="min-w-0">
                  <span className="font-medium text-foreground">{point.criterion}</span>
                  {point.comment ? <span className="block text-muted">{point.comment}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {feedback.missing.length > 0 ? (
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Missing points</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-foreground">
            {feedback.missing.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {feedback.improvements.length > 0 ? (
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Suggestions to improve</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-foreground">
            {feedback.improvements.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {feedback.revisit.length > 0 ? (
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Revisit these concepts</h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {feedback.revisit.map((item, i) => (
              <Badge key={i} variant="neutral">
                {item}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      <p className="border-t border-border pt-3 text-[11px] leading-snug text-muted">
        Generated {formatRelativeTime(feedback.generatedAt)}
        {feedback.model ? ` · ${feedback.model}` : ""}. AI feedback is a study aid, not an official IB grade.
      </p>
    </div>
  );
}
