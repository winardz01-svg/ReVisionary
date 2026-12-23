"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Brain,
  Compass,
  FileText,
  Scale,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { CouncilResult } from "@/lib/ai/types";
import { getSubject, getTopic } from "@/lib/data/subjects";
import { cn } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

interface Councillor {
  id: string;
  name: string;
  lens: string;
  description: string;
  icon: LucideIcon;
}

const COUNCILLORS: Councillor[] = [
  {
    id: "examiner",
    name: "IB Examiner",
    lens: "Assessment: command terms, marks and mark-scheme alignment",
    description: "Looks at how the question is assessed and what earns marks.",
    icon: BadgeCheck,
  },
  {
    id: "coach",
    name: "Concept Coach",
    lens: "First-principles explanation and common misconceptions",
    description: "Explains the ideas in simple steps and spots misunderstandings.",
    icon: Brain,
  },
  {
    id: "strategist",
    name: "Study Strategist",
    lens: "Revision approach, timing and practice plan",
    description: "Suggests how to revise this and when to do it.",
    icon: Compass,
  },
  {
    id: "evidence",
    name: "Evidence Checker",
    lens: "Examples, data and source evaluation",
    description: "Checks the evidence and examples to include.",
    icon: FileText,
  },
];

export function CouncilView({ subjectId, topicId }: { subjectId: string; topicId: string }) {
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const [question, setQuestion] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>(COUNCILLORS.map((c) => c.id));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CouncilResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  const toggleCouncillor = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleConvene = async () => {
    if (question.trim().length < 5) {
      toast({ title: "Enter a question", description: "Ask something specific you want the council to examine.", variant: "error" });
      return;
    }
    const chosen = COUNCILLORS.filter((c) => selectedIds.includes(c.id));
    if (chosen.length === 0) {
      toast({ title: "Choose at least one councillor", variant: "error" });
      return;
    }
    setRunning(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<CouncilResult>({
      task: "council",
      subject: subject?.name ?? "General",
      topic: topic?.title,
      question,
      councillors: chosen.map((c) => ({ name: c.name, lens: c.lens })),
    });
    setRunning(false);
    if (res.ok) {
      setResult(res.result);
      toast({ title: "Council finished", description: `${res.result.responses.length} perspectives ready.`, variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const iconFor = (name: string): LucideIcon => COUNCILLORS.find((c) => c.name === name)?.icon ?? Scale;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
      {/* Input */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Convene a council</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              Put one learning question in front of several expert lenses. {subject?.name}
              {topic ? ` · ${topic.title}` : ""}
            </p>
          </div>
          <Badge variant="neutral">Council view</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="council-question" className="text-[13px] font-medium text-foreground">
              Your question or problem
            </label>
            <Textarea
              id="council-question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={5}
              placeholder="e.g. I understand osmosis but I keep losing marks on questions about active transport. What should I focus on?"
              className="min-h-[120px]"
            />
          </div>

          <div>
            <p className="mb-2 text-[13px] font-medium text-foreground">Choose your council</p>
            <div className="space-y-2">
              {COUNCILLORS.map((councillor) => {
                const Icon = councillor.icon;
                const selected = selectedIds.includes(councillor.id);
                return (
                  <button
                    key={councillor.id}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleCouncillor(councillor.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-accent/50 bg-accent-soft/60"
                        : "border-border bg-surface hover:bg-surface-2",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                        selected
                          ? "border-accent/40 bg-surface text-accent"
                          : "border-border bg-surface-2 text-muted",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-medium text-foreground">{councillor.name}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-muted">{councillor.description}</span>
                    </span>
                    <span
                      className={cn(
                        "mt-1 h-4 w-4 shrink-0 rounded border",
                        selected ? "border-accent bg-accent" : "border-border-strong bg-surface",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {showSetup ? <AiSetupNotice feature="the council view" compact /> : null}
          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          <Button onClick={handleConvene} disabled={running || question.trim().length < 5 || selectedIds.length === 0} className="w-full">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {running ? "The council is reviewing your question…" : `Convene council (${selectedIds.length})`}
          </Button>
          <p className="text-[11px] leading-snug text-muted">
            Each councillor is a lens on the same question. The council uses one AI model with different expert
            instructions. It is not a panel of real examiners and gives no official IB advice.
          </p>
        </CardContent>
      </Card>

      {/* Output */}
      <Card className="min-w-0">
        <CardHeader>
          <div>
            <CardTitle>Council perspectives</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">One view per selected councillor.</p>
          </div>
          {result ? <Badge variant="accent">{result.responses.length} perspectives</Badge> : null}
        </CardHeader>
        <CardContent>
          {running ? (
            <div className="space-y-3" aria-busy="true" aria-label="Council is working">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-lg border border-border p-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="mt-2.5 h-4 w-full" />
                  <Skeleton className="mt-1.5 h-4 w-5/6" />
                  <Skeleton className="mt-1.5 h-4 w-2/3" />
                </div>
              ))}
            </div>
          ) : !result ? (
            <EmptyState
              icon={Scale}
              title="No council session yet"
              description="Ask a question and choose who sits on the council. Each seat gives a different perspective on the same problem: assessment, concepts, strategy and evidence."
              className="py-12"
            />
          ) : (
            <div className="space-y-3">
              {result.responses.map((response, index) => {
                const Icon = iconFor(response.councillor);
                return (
                  <div key={`${response.councillor}-${index}`} className="rounded-lg border border-border p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface-2 text-accent">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <h4 className="text-[13px] font-semibold text-foreground">{response.councillor}</h4>
                    </div>
                    {response.perspective ? (
                      <p className="mt-2.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground">
                        {response.perspective}
                      </p>
                    ) : null}
                    {response.keyPoints.length > 0 ? (
                      <ul className="mt-2.5 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-foreground marker:text-muted">
                        {response.keyPoints.map((point, pointIndex) => (
                          <li key={pointIndex}>{point}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
              <p className="border-t border-border pt-3 text-[11px] leading-snug text-muted">
                Council responses are AI-generated study perspectives. They are not official IB advice and can be wrong.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
