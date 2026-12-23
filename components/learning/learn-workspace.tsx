"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CalendarDays,
  ChartColumn,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Lock,
  Network,
  Sparkles,
  SquarePen,
  type LucideIcon,
} from "lucide-react";
import type { Subject } from "@/types";
import { useAppData } from "@/lib/store";
import { useAiStatus } from "@/lib/ai/client";
import { useInitialParam } from "@/lib/hooks";
import { SUBJECTS, getSubject, getTopicsBySubject } from "@/lib/data/subjects";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/form";
import { Tutor } from "./tutor";
import { Summarizer } from "./summarizer";
import { QuizGenerator } from "./quiz-generator";
import { AnalogiesTool } from "./analogies";
import { MindMapWorkspace } from "./mind-map";
import { GapDiagnosis } from "./gap-diagnosis";
import { CouncilView } from "./council-view";

type LearnToolId = "tutor" | "summarizer" | "quiz" | "analogies" | "mindmap" | "diagnosis" | "council";

const TOOLS: { id: LearnToolId; label: string; description: string; icon: LucideIcon }[] = [
  { id: "tutor", label: "AI Tutor", description: "Ask questions and work step by step", icon: GraduationCap },
  { id: "summarizer", label: "Summarizer", description: "Turn notes into revision summaries", icon: FileText },
  { id: "quiz", label: "Quiz Generator", description: "Create and take a quiz", icon: ListChecks },
  { id: "analogies", label: "Analogies", description: "Explain concepts with comparisons", icon: Lightbulb },
  { id: "mindmap", label: "Mind Maps", description: "Organise a topic visually", icon: Network },
  { id: "diagnosis", label: "Gap Diagnosis", description: "Find topics to revise", icon: Sparkles },
  { id: "council", label: "Council View", description: "Multiple views on one question", icon: Brain },
];

export function LearnWorkspace() {
  const { data, recordTopicOpen } = useAppData();
  const { status: aiStatus } = useAiStatus();
  const initialTool = useInitialParam("tool");
  const initialSubject = useInitialParam("subject");
  const initialTopic = useInitialParam("topic");
  const initialConversation = useInitialParam("conversation");
  const initialMap = useInitialParam("map");
  const initialQuiz = useInitialParam("quiz");

  const [tool, setTool] = useState<LearnToolId>("tutor");
  const [subjectId, setSubjectId] = useState<string>(() => {
    const first = data.profile.subjects.find((s) => s.subjectId !== "tok");
    return first?.subjectId ?? "biology";
  });
  const [topicId, setTopicId] = useState<string>("");

  useEffect(() => {
    if (initialTool && TOOLS.some((t) => t.id === initialTool)) {
      setTool(initialTool as LearnToolId);
    }
  }, [initialTool]);

  useEffect(() => {
    if (initialSubject && getSubject(initialSubject)) setSubjectId(initialSubject);
  }, [initialSubject]);

  useEffect(() => {
    if (!initialTopic) return;
    const topic = getTopicsBySubject(subjectId).find((t) => t.id === initialTopic);
    if (topic) {
      setTopicId(topic.id);
    } else {
      const anyTopic = SUBJECTS.flatMap((s) => getTopicsBySubject(s.id)).find((t) => t.id === initialTopic);
      if (anyTopic) {
        setSubjectId(anyTopic.subjectId);
        setTopicId(anyTopic.id);
      }
    }
    // Only react to the query parameter changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic]);

  const profileSubjects = data.profile.subjects
    .map((s) => ({ ...s, subject: getSubject(s.subjectId) }))
    .filter((s): s is typeof s & { subject: Subject } => Boolean(s.subject));
  const subjectOptions: { id: string; name: string; level?: string }[] =
    profileSubjects.length > 0
      ? profileSubjects.map((s) => ({ id: s.subject.id, name: s.subject.name, level: s.level }))
      : SUBJECTS.map((s) => ({ id: s.id, name: s.name }));

  const topics = getTopicsBySubject(subjectId);
  const activeSubject = getSubject(subjectId);
  const activeTopic = topics.find((t) => t.id === topicId);
  const activeTool = TOOLS.find((t) => t.id === tool) ?? TOOLS[0];
  const ActiveToolIcon = activeTool.icon;
  const subjectColor = activeSubject?.color ?? "#22d3ee";

  const quickLinks: { href: string; label: string; description: string; icon: LucideIcon }[] = [
    {
      href: `/practice?subject=${subjectId}`,
      label: "Practise this subject",
      description: "IB-style questions and mark schemes",
      icon: SquarePen,
    },
    {
      href: "/plan?new=1",
      label: "Plan a study session",
      description: "Add a task with a deadline",
      icon: CalendarDays,
    },
    {
      href: "/progress",
      label: "Review your progress",
      description: "Mastery, accuracy and study time",
      icon: ChartColumn,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">AI workspace</p>
          <h2 className="mt-1 font-display text-[28px] font-semibold leading-[1.08] tracking-[-0.02em] text-foreground sm:text-[32px]">
            Learn
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Your AI learning workspace. Choose a subject and topic, then pick a tool.
          </p>
        </div>
        <Badge variant={aiStatus?.configured ? "success" : aiStatus === null ? "neutral" : "warning"}>
          <span
            className={cn(
              "inline-block h-1.5 w-1.5 rounded-full",
              aiStatus?.configured ? "bg-emerald-500 shadow-[0_0_8px_rgb(16,185,129)]" : "bg-amber-500",
            )}
            aria-hidden="true"
          />
          {aiStatus === null
            ? "Checking AI status…"
            : aiStatus.configured
              ? `AI connected · ${aiStatus.model}`
              : "AI not connected"}
        </Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_288px]">
        {/* Tool rail */}
        <Card className="h-fit rounded-2xl p-2 lg:sticky lg:top-20">
          <p className="hidden px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted lg:block">
            Learning tools
          </p>
          <div className="flex gap-1 overflow-x-auto rev-scroll lg:flex-col lg:overflow-visible">
            {TOOLS.map((item) => {
              const Icon = item.icon;
              const active = tool === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTool(item.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-full",
                    active
                      ? "bg-accent-soft text-accent ring-1 ring-inset ring-accent/25"
                      : "text-muted hover:bg-surface-2/70 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block whitespace-nowrap text-[13px] font-medium lg:whitespace-normal">
                      {item.label}
                    </span>
                    <span className="hidden text-[11px] leading-snug text-muted lg:block">{item.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Workspace */}
        <div className="min-w-0 space-y-4">
          {/* Context bar */}
          <Card className="rounded-2xl p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="learn-subject">Subject</Label>
                <Select
                  id="learn-subject"
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    setTopicId("");
                  }}
                >
                  {subjectOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                      {s.level ? ` · ${s.level}` : ""}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="learn-topic">Topic</Label>
                <Select
                  id="learn-topic"
                  value={topicId}
                  onChange={(e) => {
                    setTopicId(e.target.value);
                    if (e.target.value) recordTopicOpen(subjectId, e.target.value);
                  }}
                >
                  <option value="">All topics in {activeSubject?.shortName ?? "subject"}</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.code ? `${t.code} · ${t.title}` : t.title}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: subjectColor }}
                aria-hidden="true"
              />
              Context: {activeSubject?.name ?? "Subject"} · {activeTopic ? activeTopic.title : "All topics"}. Tools use
              this context when they generate content.
            </p>
          </Card>

          {tool === "tutor" ? (
            <Tutor subjectId={subjectId} topicId={topicId} initialConversationId={initialConversation} />
          ) : null}
          {tool === "summarizer" ? <Summarizer subjectId={subjectId} topicId={topicId} /> : null}
          {tool === "quiz" ? <QuizGenerator subjectId={subjectId} topicId={topicId} initialQuizId={initialQuiz} /> : null}
          {tool === "analogies" ? <AnalogiesTool subjectId={subjectId} topicId={topicId} /> : null}
          {tool === "mindmap" ? (
            <MindMapWorkspace subjectId={subjectId} topicId={topicId} initialMapId={initialMap} />
          ) : null}
          {tool === "diagnosis" ? <GapDiagnosis subjectId={subjectId} topicId={topicId} /> : null}
          {tool === "council" ? <CouncilView subjectId={subjectId} topicId={topicId} /> : null}
        </div>

        {/* Contextual rail */}
        <aside className="hidden h-fit flex-col gap-4 xl:sticky xl:top-20 xl:flex" aria-label="Workspace context">
          {/* Active tool + context */}
          <Card className="rounded-2xl p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Active tool</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent">
                <ActiveToolIcon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[15px] font-semibold leading-tight text-foreground">{activeTool.label}</p>
                <p className="mt-0.5 text-[12px] leading-snug text-muted">{activeTool.description}</p>
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-border/70 pt-3.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Subject</span>
                <span className="flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: subjectColor }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{activeSubject?.shortName ?? "—"}</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Topic</span>
                <span className="max-w-[65%] truncate text-right font-medium text-foreground">
                  {activeTopic?.title ?? "All topics"}
                </span>
              </div>
            </div>
          </Card>

          {/* AI status */}
          <Card className="rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">AI status</p>
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  aiStatus?.configured ? "bg-emerald-500 shadow-[0_0_8px_rgb(16,185,129)]" : "bg-amber-500",
                )}
                aria-hidden="true"
              />
            </div>
            {aiStatus === null ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted">Checking the server for an AI provider…</p>
            ) : aiStatus.configured ? (
              <>
                <p className="mt-3 flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                  Connected
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  Requests run through secure server routes using{" "}
                  <span className="font-medium text-foreground">{aiStatus.model}</span>.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 flex items-center gap-1.5 text-[13px] font-medium text-foreground">
                  <Lock className="h-3.5 w-3.5 text-amber-500 dark:text-amber-300" aria-hidden="true" />
                  Setup needed
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  Add the key below to{" "}
                  <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[11px] text-foreground">.env.local</code>{" "}
                  and restart the server.
                </p>
                <pre className="mt-2.5 overflow-x-auto rounded-lg border border-border bg-surface-2/70 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground rev-scroll">
{`OPENROUTER_API_KEY=your_key_here`}
                </pre>
                <p className="mt-2 text-[11.5px] leading-snug text-muted">
                  Until then, no replies or generated content are invented.
                </p>
              </>
            )}
          </Card>

          {/* Quick links */}
          <Card className="rounded-2xl p-2">
            <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Quick links</p>
            <ul>
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-surface-2/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2/60 text-muted transition-colors group-hover:border-accent/40 group-hover:text-accent">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-foreground">{link.label}</span>
                        <span className="block truncate text-[11px] text-muted">{link.description}</span>
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
