"use client";

import { useState } from "react";
import { Lightbulb, Save, Sparkles } from "lucide-react";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { AnalogyResult } from "@/lib/ai/types";
import { CURATED_ANALOGIES } from "@/lib/data/analogies";
import { getSubject, getSubjectName, getTopic } from "@/lib/data/subjects";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

const STYLES = ["Everyday life", "Sports", "Cooking", "Technology", "Nature", "Music"];

export function AnalogiesTool({ subjectId, topicId }: { subjectId: string; topicId: string }) {
  const { addMaterial } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const [concept, setConcept] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalogyResult | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  const handleGenerate = async () => {
    if (concept.trim().length < 2) {
      toast({ title: "Enter a concept", description: "For example: limiting reactants, opportunity cost or osmosis.", variant: "error" });
      return;
    }
    setLoading(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<AnalogyResult>({
      task: "analogy",
      subject: subject?.name ?? "General",
      topic: topic?.title,
      concept,
      style,
    });
    setLoading(false);
    if (res.ok) {
      setResult(res.result);
      toast({ title: "Analogy ready", variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const handleSave = () => {
    if (!result) return;
    addMaterial({
      title: `Analogy: ${concept.trim()}`,
      subjectId,
      topicId: topicId || undefined,
      kind: "summary",
      source: "ai",
      content: `${result.analogy}\n\nExample:\n${result.example}\n\nWhere the analogy breaks down:\n${result.limits}`,
    });
    toast({ title: "Saved to materials", description: "Find it in the Summarizer materials list.", variant: "success" });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
        {/* Form */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Explain with an analogy</CardTitle>
              <p className="mt-1 text-[13px] leading-snug text-muted">
                Turn a difficult idea into a simple comparison. {subject?.name}
                {topic ? ` · ${topic.title}` : ""}
              </p>
            </div>
            <Badge variant="neutral">AI analogies</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="analogy-concept">Concept</Label>
              <Input
                id="analogy-concept"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleGenerate();
                }}
                placeholder="e.g. Limiting reactant, opportunity cost, osmosis"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="analogy-style">Analogy setting</Label>
              <Select id="analogy-style" value={style} onChange={(e) => setStyle(e.target.value)}>
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            {showSetup ? <AiSetupNotice feature="AI analogies" compact /> : null}
            {error ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            ) : null}
            <Button onClick={handleGenerate} disabled={loading || concept.trim().length < 2} className="w-full">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {loading ? "Building analogy…" : "Create analogy"}
            </Button>
          </CardContent>
        </Card>

        {/* Result */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Analogy breakdown</CardTitle>
              <p className="mt-1 text-[13px] leading-snug text-muted">
                The comparison, the mapping and where it stops being accurate.
              </p>
            </div>
            {result ? <Badge variant="accent">AI generated</Badge> : null}
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3" aria-busy="true" aria-label="Creating analogy">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-16 w-full rounded-lg" />
              </div>
            ) : !result ? (
              <EmptyState
                icon={Lightbulb}
                title="Your analogy will appear here"
                description="Enter a concept and choose a setting. You will get the analogy, a clear mapping to the real idea, a worked example, and its limits."
                className="py-12"
              />
            ) : (
              <div className="space-y-4">
                <p className="font-display text-[18px] leading-relaxed text-foreground">{result.analogy}</p>

                {result.mapping.length > 0 ? (
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Mapping</h4>
                    <ul className="mt-2 space-y-1.5">
                      {result.mapping.map((row, index) => (
                        <li
                          key={index}
                          className="grid gap-1 rounded-lg border border-border bg-surface-2/60 px-3 py-2 text-[13px] sm:grid-cols-2 sm:gap-3"
                        >
                          <span className="font-medium text-foreground">{row.concept}</span>
                          <span className="text-muted">{row.comparison}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {result.example ? (
                  <div className="rounded-lg border border-border bg-surface-2/60 p-4">
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Worked example</h4>
                    <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground">{result.example}</p>
                  </div>
                ) : null}

                {result.limits ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/5">
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-amber-800 dark:text-amber-300">
                      Where the analogy breaks down
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-foreground">{result.limits}</p>
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                  <Button variant="secondary" onClick={handleSave}>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save to materials
                  </Button>
                </div>
                <p className="text-[11px] leading-snug text-muted">
                  Analogies simplify. Check the formal definition before an exam.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Curated examples */}
      <section aria-label="Curated example analogies">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-semibold text-foreground">Curated examples</h3>
            <p className="mt-0.5 text-[13px] text-muted">
              Hand-written Revisionary examples for study. These are not AI-generated.
            </p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {CURATED_ANALOGIES.map((item) => {
            const subject = getSubject(item.subjectId);
            return (
              <Card key={item.id} className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: subject?.color ?? "var(--accent)" }}
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-medium text-muted">
                    {getSubjectName(item.subjectId)} · {item.concept}
                  </span>
                  <Badge variant="neutral" className="ml-auto">
                    Curated
                  </Badge>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground">{item.analogy}</p>
                <p className="mt-2 text-[12px] leading-snug text-muted">
                  <span className="font-medium text-foreground">Why it works: </span>
                  {item.insight}
                </p>
                <p className="mt-1.5 text-[12px] leading-snug text-muted">
                  <span className="font-medium text-foreground">Limit: </span>
                  {item.limit}
                </p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
