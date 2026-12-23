"use client";

import { useEffect, useState } from "react";
import {
  Brain,
  FileText,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Network,
  Sparkles,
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] leading-tight tracking-tight text-foreground">Learn</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Your AI learning workspace. Choose a subject and topic, then pick a tool.
          </p>
        </div>
        <Badge variant={aiStatus?.configured ? "success" : aiStatus === null ? "neutral" : "warning"}>
          <span
            className={cn(
              "inline-block h-1.5 w-1.5 rounded-full",
              aiStatus?.configured ? "bg-emerald-500" : "bg-amber-500",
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

      <div className="grid gap-5 lg:grid-cols-[236px_minmax(0,1fr)]">
        {/* Tool rail */}
        <Card className="h-fit p-2 lg:sticky lg:top-20">
          <p className="hidden px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted lg:block">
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
                    "flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-full",
                    active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-foreground",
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
          <Card className="p-4">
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
            <p className="mt-2.5 text-[12px] text-muted">
              Context: {activeSubject?.name ?? "Subject"} · {activeTopic ? activeTopic.title : "All topics"}. Tools use this
              context when they generate content.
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
      </div>
    </div>
  );
}
