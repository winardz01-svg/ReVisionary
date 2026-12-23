"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, CircleAlert, ListChecks, Save, Sparkles } from "lucide-react";
import type { AppData } from "@/types";
import type { DiagnosisResult } from "@/lib/ai/types";
import { MASTERY_LABELS, getMasteryMap } from "@/lib/analytics";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import { getPracticeQuestion } from "@/lib/data/questions";
import { getSubject, getSubjectName, getTopic, getTopicsBySubject } from "@/lib/data/subjects";
import { cn, formatRelativeTime } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Segmented, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

type EvidenceMode = "local" | "notes";

interface CategoryItem {
  topic: string;
  evidence: string;
}

function buildLocalDiagnosis(data: AppData, subjectId: string, topicId: string): DiagnosisResult {
  const mastery = getMasteryMap(data);
  const topics = getTopicsBySubject(subjectId).filter((t) => !topicId || t.id === topicId);

  const strong: CategoryItem[] = [];
  const partial: CategoryItem[] = [];
  const needsRevision: CategoryItem[] = [];

  for (const topic of topics) {
    const entry = mastery.get(topic.id);
    if (!entry) continue;
    const value = entry.latest.value;

    let awarded = 0;
    let available = 0;
    for (const attempt of Object.values(data.attempts)) {
      if (attempt.status !== "completed" || typeof attempt.selfScore !== "number") continue;
      const question = getPracticeQuestion(attempt.questionId);
      if (!question || question.topicId !== topic.id) continue;
      awarded += attempt.selfScore;
      available += question.marks;
    }

    const evidence =
      `Latest mastery ${value}%` +
      (available > 0 ? ` · self-assessed practice ${awarded}/${available} marks` : " · no marked practice yet");
    const item: CategoryItem = { topic: topic.title, evidence };
    if (value >= 75) strong.push(item);
    else if (value >= 50) partial.push(item);
    else needsRevision.push(item);
  }

  const nextSteps: string[] = [];
  if (needsRevision.length > 0) {
    nextSteps.push(
      `Start with ${needsRevision[0].topic}: review the concept with the tutor, then answer one practice question.`,
    );
  }
  if (partial.length > 0) {
    nextSteps.push(`Reinforce ${partial[0].topic} with a short quiz and check the mark scheme.`);
  }
  if (strong.length > 0) {
    nextSteps.push("Keep strong topics fresh with one quick practice question each week.");
  }
  if (nextSteps.length === 0) {
    nextSteps.push(
      "There is no mastery data for this selection yet. Complete a practice question or log a study session to build your picture.",
    );
  }

  return { strong, partial, needsRevision, misconceptions: [], nextSteps };
}

const CATEGORY_STYLES = {
  strong: {
    title: "Strong understanding",
    badge: "success" as const,
    icon: CheckCircle2,
    iconClass: "text-emerald-600 dark:text-emerald-400",
    empty: "No strong topics in this selection yet.",
  },
  partial: {
    title: "Partial understanding",
    badge: "warning" as const,
    icon: Circle,
    iconClass: "text-amber-500",
    empty: "No partially understood topics flagged.",
  },
  "needs-revision": {
    title: "Needs revision",
    badge: "danger" as const,
    icon: CircleAlert,
    iconClass: "text-rose-600 dark:text-rose-400",
    empty: "No topics flagged for revision.",
  },
};

export function GapDiagnosis({ subjectId, topicId }: { subjectId: string; topicId: string }) {
  const { data, addGap, addProgress } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const [mode, setMode] = useState<EvidenceMode>("local");
  const [contextText, setContextText] = useState("");
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [kind, setKind] = useState<"local" | "ai">("local");
  const [model, setModel] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [saved, setSaved] = useState(false);

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);
  const recentGaps = data.gaps.slice(0, 6);

  const handleLocal = () => {
    setError(null);
    setNotConfigured(false);
    setKind("local");
    setModel(undefined);
    setResult(buildLocalDiagnosis(data, subjectId, topicId));
    setSaved(false);
  };

  const handleAi = async () => {
    if (contextText.trim().length < 20) {
      toast({
        title: "Add some evidence first",
        description: "Paste your answers, quiz scores or notes about what felt difficult.",
        variant: "error",
      });
      return;
    }
    setLoading(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<DiagnosisResult>({
      task: "diagnose",
      subject: subject?.name ?? "General",
      topic: topic?.title,
      context: contextText,
    });
    setLoading(false);
    if (res.ok) {
      setResult(res.result);
      setKind("ai");
      setModel(res.model);
      setSaved(false);
      toast({ title: "Diagnosis ready", description: "Review the categories and next steps.", variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const handleSave = () => {
    if (!result) return;
    const subjectTopics = getTopicsBySubject(subjectId);
    let count = 0;

    const store = (
      items: CategoryItem[],
      status: "strong" | "partial" | "needs-revision",
      masteryValue: number,
      recommendation: string,
    ) => {
      items.forEach((item) => {
        const localTopic =
          subjectTopics.find((t) => t.title.toLowerCase() === item.topic.toLowerCase()) ??
          (topicId ? getTopic(topicId) : undefined) ??
          subjectTopics[0];
        if (!localTopic) return;
        addGap({
          subjectId,
          topicId: localTopic.id,
          status,
          evidence: item.evidence || "From diagnosis",
          recommendation,
          source: kind === "ai" ? "diagnosis" : "local-analysis",
        });
        addProgress({ subjectId, topicId: localTopic.id, kind: "mastery", value: masteryValue, source: "diagnosis" });
        count += 1;
      });
    };

    store(
      result.needsRevision,
      "needs-revision",
      40,
      "Revisit the concept with the tutor, then answer a practice question and self-mark it.",
    );
    store(
      result.partial,
      "partial",
      62,
      "Use a short quiz and compare your answer with the mark scheme to close the gaps.",
    );
    store(result.strong, "strong", 85, "Keep it fresh with a quick practice question or spaced review.");

    if (count === 0) {
      toast({
        title: "Nothing to save",
        description: "The analysis found no topic-level results to store.",
        variant: "error",
      });
      return;
    }
    setSaved(true);
    toast({
      title: "Diagnosis saved",
      description: `${count} ${count === 1 ? "record" : "records"} stored and topic mastery updated.`,
      variant: "success",
    });
  };

  const renderCategory = (
    items: CategoryItem[],
    styleKey: keyof typeof CATEGORY_STYLES,
  ) => {
    const style = CATEGORY_STYLES[styleKey];
    const Icon = style.icon;
    return (
      <div className="rounded-lg border border-border bg-surface-2/60 p-3.5">
        <div className="flex items-center gap-2">
          <Icon className={cn("h-4 w-4 shrink-0", style.iconClass)} aria-hidden="true" />
          <h4 className="min-w-0 flex-1 text-[12px] font-semibold text-foreground">{style.title}</h4>
          <Badge variant={style.badge}>{items.length}</Badge>
        </div>
        {items.length === 0 ? (
          <p className="mt-2 text-[12px] leading-snug text-muted">{style.empty}</p>
        ) : (
          <ul className="mt-2.5 space-y-2.5">
            {items.map((item, index) => (
              <li key={`${item.topic}-${index}`}>
                <p className="text-[13px] font-medium leading-snug text-foreground">{item.topic}</p>
                {item.evidence ? (
                  <p className="mt-0.5 text-[12px] leading-snug text-muted">{item.evidence}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
      {/* Input column */}
      <div className="min-w-0 space-y-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Knowledge gap diagnosis</CardTitle>
              <p className="mt-1 text-[13px] leading-snug text-muted">
                Find what you understand, what is partial and what needs revision. {subject?.name}
                {topic ? ` · ${topic.title}` : " · All topics"}
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Segmented
              options={[
                { value: "local", label: "Use my practice data" },
                { value: "notes", label: "Paste answers or notes" },
              ]}
              value={mode}
              onChange={setMode}
            />

            {mode === "local" ? (
              <>
                <p className="text-[13px] leading-relaxed text-muted">
                  This option runs a simple local rule-based analysis on your stored mastery records and self-assessed
                  practice answers for {subject?.name ?? "this subject"}. No AI is used and nothing is sent to a server.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={handleLocal}>
                    <ListChecks className="h-4 w-4" aria-hidden="true" />
                    Run local analysis
                  </Button>
                  <Link
                    href={`/practice?subject=${subjectId}`}
                    className={buttonStyles({ variant: "secondary", size: "md" })}
                  >
                    Add practice data
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="gap-context" className="text-[13px] font-medium text-foreground">
                    Performance evidence
                  </label>
                  <Textarea
                    id="gap-context"
                    value={contextText}
                    onChange={(e) => setContextText(e.target.value)}
                    rows={7}
                    placeholder="Paste your answers, quiz results or notes about what felt difficult. For example: “I got the calculation questions right but I always lose marks on explanations…”"
                    className="min-h-[150px]"
                  />
                </div>
                {showSetup ? <AiSetupNotice feature="AI diagnosis" compact /> : null}
                {error ? (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </div>
                ) : null}
                <Button onClick={handleAi} disabled={loading || contextText.trim().length < 20}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {loading ? "Analysing…" : "Run AI diagnosis"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Saved diagnosis records</CardTitle>
              <p className="mt-1 text-[13px] leading-snug text-muted">Gap records stored on this device.</p>
            </div>
          </CardHeader>
          <CardContent>
            {recentGaps.length === 0 ? (
              <EmptyState
                icon={ListChecks}
                title="No saved diagnoses yet"
                description="Run an analysis and choose Save diagnosis to keep the results here."
                compact
              />
            ) : (
              <ul className="space-y-2.5">
                {recentGaps.map((gap) => (
                  <li key={gap.id} className="rounded-lg border border-border px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-medium text-foreground">
                        {getTopic(gap.topicId)?.title ?? getSubjectName(gap.subjectId)}
                      </span>
                      <Badge
                        variant={
                          gap.status === "strong" ? "success" : gap.status === "partial" ? "warning" : "danger"
                        }
                      >
                        {MASTERY_LABELS[gap.status]}
                      </Badge>
                      <span className="ml-auto text-[11px] text-muted">{formatRelativeTime(gap.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-muted">{gap.evidence}</p>
                    <p className="mt-1 text-[12px] leading-snug text-foreground">{gap.recommendation}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Result column */}
      <Card className="min-w-0">
        <CardHeader>
          <div>
            <CardTitle>Diagnosis</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              Topic-level understanding and recommended next steps.
            </p>
          </div>
          {result ? (
            <Badge variant={kind === "ai" ? "accent" : "neutral"}>
              {kind === "ai" ? "AI diagnosis" : "Local analysis · not AI"}
            </Badge>
          ) : null}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Analysing evidence">
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : !result ? (
            <EmptyState
              icon={ListChecks}
              title="Your diagnosis will appear here"
              description="Use the local analysis on your own data, or paste answers and notes for an AI diagnosis. You will see topics split into strong, partial and needs revision."
              className="py-12"
            />
          ) : (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {renderCategory(result.strong, "strong")}
                {renderCategory(result.partial, "partial")}
                {renderCategory(result.needsRevision, "needs-revision")}
              </div>

              <div className="rounded-lg border border-border bg-surface-2/60 p-4">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Common misunderstandings
                </h4>
                {result.misconceptions.length === 0 ? (
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                    {kind === "ai"
                      ? "No common misconceptions were listed."
                      : "Local analysis cannot detect misconceptions. Paste some answers and use AI diagnosis for this."}
                  </p>
                ) : (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-foreground">
                    {result.misconceptions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-border bg-surface-2/60 p-4">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Recommended next steps</h4>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-foreground">
                  {result.nextSteps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Button onClick={handleSave} disabled={saved}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saved ? "Diagnosis saved" : "Save diagnosis"}
                </Button>
                <p className="text-[12px] leading-snug text-muted">
                  Saving stores gap records and updates topic mastery for this subject.
                </p>
              </div>
              <p className="text-[11px] leading-snug text-muted">
                {kind === "ai"
                  ? "AI diagnosis is based only on the evidence you provided. It can be wrong."
                  : "Local analysis is a rule-based summary of your stored data. It is not an AI diagnosis."}
                {model ? ` Model: ${model}.` : ""}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
