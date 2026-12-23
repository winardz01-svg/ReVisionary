"use client";

import { useRef, useState } from "react";
import { Copy, FileText, Save, Sparkles, Trash2, Upload } from "lucide-react";
import type { LearningMaterial } from "@/types";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { SummaryResult } from "@/lib/ai/types";
import { getSubject, getTopic } from "@/lib/data/subjects";
import { formatRelativeTime, todayISO } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select, Switch, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

function summaryToText(result: SummaryResult): string {
  const lines: string[] = [result.title, "", result.overview];
  result.sections.forEach((section) => {
    lines.push("", section.heading);
    section.points.forEach((point) => lines.push(`- ${point}`));
  });
  if (result.keyTerms.length > 0) {
    lines.push("", "Key terms");
    result.keyTerms.forEach((term) => lines.push(`- ${term.term}: ${term.definition}`));
  }
  return lines.join("\n");
}

export function Summarizer({ subjectId, topicId }: { subjectId: string; topicId: string }) {
  const { data, addMaterial, deleteMaterial, addSession } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [style, setStyle] = useState<"concise" | "balanced" | "detailed">("balanced");
  const [includeDefinitions, setIncludeDefinitions] = useState(true);
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [resultMeta, setResultMeta] = useState<{ model?: string; title: string } | null>(null);

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const allowed = /\.(txt|md|markdown)$/i.test(file.name) || file.type === "text/plain" || file.type === "text/markdown";
    if (!allowed) {
      toast({
        title: "Unsupported file type",
        description: "Upload a .txt or .md file. PDF and Word import will come later.",
        variant: "error",
      });
      return;
    }
    if (file.size > 300_000) {
      toast({ title: "File is too large", description: "Use a file under 300 KB for now.", variant: "error" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      setNotes(text);
      setUploadName(file.name);
      if (!title.trim()) setTitle(file.name.replace(/\.(txt|md|markdown)$/i, ""));
      toast({ title: "File loaded", description: `${file.name} is ready to summarise.`, variant: "success" });
    };
    reader.onerror = () => toast({ title: "Could not read the file", variant: "error" });
    reader.readAsText(file);
  };

  const handleGenerate = async () => {
    if (notes.trim().length < 20) {
      toast({
        title: "Add some notes first",
        description: "Paste at least a few sentences or load a text file.",
        variant: "error",
      });
      return;
    }
    setGenerating(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<SummaryResult>({
      task: "summarize",
      subject: subject?.name ?? "General",
      topic: topic?.title,
      notes,
      style,
      includeDefinitions,
    });
    setGenerating(false);
    if (res.ok) {
      setResult(res.result);
      setResultMeta({ model: res.model, title: title.trim() || res.result.title });
      toast({ title: "Summary ready", description: "Review it, then save it to your materials.", variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const handleSaveNotes = () => {
    if (notes.trim().length === 0) {
      toast({ title: "Nothing to save", description: "Add some notes first.", variant: "error" });
      return;
    }
    addMaterial({
      title: title.trim() || uploadName || `Notes: ${topic?.title ?? subject?.name ?? "Study notes"}`,
      subjectId,
      topicId: topicId || undefined,
      kind: uploadName ? "upload" : "notes",
      source: "student",
      content: notes,
    });
    toast({ title: "Notes saved to materials", variant: "success" });
  };

  const handleSaveSummary = () => {
    if (!result) return;
    const summaryTitle = resultMeta?.title || result.title || "Summary";
    addMaterial({
      title: summaryTitle,
      subjectId,
      topicId: topicId || undefined,
      kind: "summary",
      source: "ai",
      content: summaryToText(result),
    });
    addSession({
      subjectId,
      topicId: topicId || undefined,
      tool: "summarizer",
      title: `Summary: ${summaryTitle}`,
      minutes: 10,
      date: todayISO(),
      completed: true,
      source: "live",
    });
    toast({ title: "Summary saved", description: "Find it in your materials list.", variant: "success" });
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(summaryToText(result));
      toast({ title: "Copied to clipboard", variant: "success" });
    } catch {
      toast({ title: "Could not copy", description: "Your browser blocked clipboard access.", variant: "error" });
    }
  };

  const loadMaterial = (material: LearningMaterial) => {
    setNotes(material.content);
    setTitle(material.title);
    setUploadName(material.kind === "upload" ? material.title : null);
    toast({ title: "Loaded into the editor", description: material.title, variant: "info" });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Input */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Source notes</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              Paste notes or upload a text file. {subject?.name}
              {topic ? ` · ${topic.title}` : ""}
            </p>
          </div>
          <Badge variant="neutral">AI summarizer</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="sum-title">Title (optional)</Label>
              <Input
                id="sum-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Membrane transport notes"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sum-style">Summary depth</Label>
              <Select id="sum-style" value={style} onChange={(e) => setStyle(e.target.value as typeof style)}>
                <option value="concise">Concise</option>
                <option value="balanced">Balanced</option>
                <option value="detailed">Detailed</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sum-notes">Your notes</Label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.markdown,text/plain,text/markdown"
                  className="hidden"
                  onChange={(e) => {
                    handleFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload .txt or .md
                </Button>
              </div>
            </div>
            {uploadName ? (
              <p className="text-[12px] text-muted">
                Loaded from <span className="font-medium text-foreground">{uploadName}</span>
              </p>
            ) : null}
            <Textarea
              id="sum-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your class notes, textbook notes or a passage here…"
              className="min-h-[220px]"
            />
            <p className="text-[12px] text-muted">{notes.trim() ? `${notes.trim().split(/\s+/).length} words` : "Notes are used only for this request."}</p>
          </div>

          <Switch
            checked={includeDefinitions}
            onChange={setIncludeDefinitions}
            label="Include key terms and definitions"
            description="Adds a glossary of essential terminology."
          />

          {showSetup ? <AiSetupNotice feature="the AI summarizer" compact /> : null}
          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[13px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button onClick={handleGenerate} disabled={generating || notes.trim().length < 20}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {generating ? "Summarising…" : "Generate summary"}
            </Button>
            <Button variant="secondary" onClick={handleSaveNotes} disabled={notes.trim().length === 0}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save notes only
            </Button>
          </div>

          {data.materials.length > 0 ? (
            <div className="border-t border-border pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Saved materials</p>
              <ul className="mt-2 space-y-1.5">
                {data.materials.slice(0, 5).map((material) => (
                  <li
                    key={material.id}
                    className="flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-2.5 py-2"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => loadMaterial(material)}
                      className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none"
                    >
                      <span className="block truncate text-[13px] font-medium text-foreground">{material.title}</span>
                      <span className="block truncate text-[11px] text-muted">
                        {getSubject(material.subjectId)?.shortName ?? "Subject"} ·{" "}
                        {material.kind === "summary" ? "AI summary" : material.kind === "upload" ? "Upload" : "Notes"} ·{" "}
                        {formatRelativeTime(material.createdAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMaterial(material.id);
                        toast({ title: "Material deleted", variant: "default" });
                      }}
                      aria-label={`Delete material "${material.title}"`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Output */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Structured summary</CardTitle>
            <p className="mt-1 text-[13px] leading-snug text-muted">
              Overview, topic breakdown, key points and terminology.
            </p>
          </div>
          {result ? <Badge variant="accent">AI generated</Badge> : null}
        </CardHeader>
        <CardContent>
          {generating ? (
            <div className="space-y-3" aria-busy="true" aria-label="Creating summary">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : !result ? (
            <EmptyState
              icon={FileText}
              title="Your summary will appear here"
              description="Add your notes on the left and select Generate summary. The result is structured for revision, not copied word for word."
              className="py-12"
            />
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="font-display text-[22px] leading-tight tracking-tight text-foreground">
                  {resultMeta?.title || result.title || "Summary"}
                </h3>
                {result.overview ? (
                  <p className="mt-2 text-[13px] leading-relaxed text-foreground">{result.overview}</p>
                ) : null}
              </div>

              {result.sections.length > 0 ? (
                <div className="space-y-3.5">
                  {result.sections.map((section, index) => (
                    <div key={index} className="rounded-lg border border-border bg-surface-2/60 p-4">
                      <h4 className="text-[13px] font-semibold text-foreground">{section.heading}</h4>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-foreground marker:text-muted">
                        {section.points.map((point, pointIndex) => (
                          <li key={pointIndex}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}

              {result.keyTerms.length > 0 ? (
                <div>
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Key terms</h4>
                  <dl className="mt-2 space-y-2">
                    {result.keyTerms.map((term, index) => (
                      <div key={index} className="rounded-lg border border-border px-3 py-2.5">
                        <dt className="text-[13px] font-semibold text-foreground">{term.term}</dt>
                        <dd className="mt-0.5 text-[13px] leading-relaxed text-muted">{term.definition}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Button onClick={handleSaveSummary}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save to materials
                </Button>
                <Button variant="secondary" onClick={handleCopy}>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy text
                </Button>
              </div>
              <p className="text-[11px] leading-snug text-muted">
                AI summaries can miss details or make mistakes. Check them against your notes and textbook.
                {resultMeta?.model ? ` Model: ${resultMeta.model}.` : ""}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
