"use client";

import { useState } from "react";
import { HeartPulse, Save } from "lucide-react";
import { useAppData } from "@/lib/store";
import { getIncompleteTasks, getOverdueTasks, getTasksDueToday } from "@/lib/analytics";
import { getSubject, getSubjectName } from "@/lib/data/subjects";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";

const PREPARED_LABELS = ["Not ready", "A little ready", "Somewhat ready", "Mostly ready", "Very ready"];
const WORKLOAD_LABELS = ["Light", "Manageable", "Balanced", "Heavy", "Very heavy"];

export function ReflectionPanel() {
  const { data, addReflection } = useAppData();
  const { toast } = useToast();

  const subjectOptions = data.profile.subjects
    .map((s) => getSubject(s.subjectId))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const [prepared, setPrepared] = useState(3);
  const [workload, setWorkload] = useState(3);
  const [prioritySubjectId, setPrioritySubjectId] = useState<string>("");
  const [note, setNote] = useState("");

  const overdue = getOverdueTasks(data).length;
  const openTasks = getIncompleteTasks(data).length;
  const dueToday = getTasksDueToday(data).filter((t) => !t.completed).length;

  const guidance: string[] = [];
  if (workload >= 4 && overdue > 0) {
    guidance.push(
      `Your workload feels heavy and ${overdue} ${overdue === 1 ? "task is" : "tasks are"} overdue. Pick one overdue task and move it to a day with space. Try not to catch up on everything at once.`,
    );
  } else if (workload >= 4) {
    guidance.push(
      "Your workload feels heavy. Choose the two most important tasks for tomorrow and leave the rest for later.",
    );
  } else if (workload <= 2) {
    guidance.push(
      "Your workload feels manageable right now. A short session on a weaker topic would be a good use of the extra time.",
    );
  }

  if (prepared <= 2) {
    guidance.push(
      "You do not feel very prepared yet. Choose one weak topic and try a single practice question today. A small, concrete step helps.",
    );
  } else if (prepared >= 4) {
    guidance.push("You feel well prepared. Keep it up with short, spaced reviews rather than long cramming sessions.");
  }

  if (dueToday > 0 && workload >= 3) {
    guidance.push(
      `You have ${dueToday} ${dueToday === 1 ? "task" : "tasks"} due today. Do the quickest one first to shorten the list.`,
    );
  }

  if (guidance.length === 0) {
    guidance.push("Thanks for checking in. Use the planner to keep your week balanced and your sessions realistic.");
  }

  const handleSave = () => {
    addReflection({
      prepared,
      workload,
      prioritySubjectId: prioritySubjectId || undefined,
      note: note.trim(),
    });
    setNote("");
    toast({
      title: "Reflection saved",
      description: "This check-in is stored only on this device.",
      variant: "success",
    });
  };

  const recent = data.reflections.slice(0, 3);

  return (
    <section id="reflection" className="scroll-mt-24">
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-accent" aria-hidden="true" />
              Study reflection
            </CardTitle>
            <p className="mt-1 max-w-2xl text-[13px] leading-snug text-muted">
              An optional check-in to help you plan a sustainable workload. You can skip it at any time.
            </p>
          </div>
          <Badge variant="neutral">Optional</Badge>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="prepared">How prepared do you feel for your upcoming work?</Label>
                  <span className="text-[12px] font-medium text-accent">{PREPARED_LABELS[prepared - 1]}</span>
                </div>
                <input
                  id="prepared"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={prepared}
                  onChange={(e) => setPrepared(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
                <div className="flex justify-between text-[11px] text-muted">
                  <span>Not ready</span>
                  <span>Very ready</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="workload">How heavy does your workload feel?</Label>
                  <span className="text-[12px] font-medium text-accent">{WORKLOAD_LABELS[workload - 1]}</span>
                </div>
                <input
                  id="workload"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={workload}
                  onChange={(e) => setWorkload(Number(e.target.value))}
                  className="w-full accent-[var(--accent)]"
                />
                <div className="flex justify-between text-[11px] text-muted">
                  <span>Light</span>
                  <span>Very heavy</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reflection-subject">Main focus for now (optional)</Label>
                <Select
                  id="reflection-subject"
                  value={prioritySubjectId}
                  onChange={(e) => setPrioritySubjectId(e.target.value)}
                >
                  <option value="">No specific subject</option>
                  {subjectOptions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reflection-note">Anything you want to remember this week? (optional)</Label>
                <Textarea
                  id="reflection-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. I want to start with organic chemistry before the weekend."
                  className="min-h-[80px]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save reflection
                </Button>
                <p className="text-[12px] text-muted">{openTasks} open tasks · {dueToday} due today</p>
              </div>
            </div>

            {/* Guidance & history */}
            <div className="space-y-4">
              <div className="rounded-lg border border-accent/25 bg-accent-soft/50 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">
                  Encouraging guidance
                </p>
                <ul className="mt-2 space-y-1.5">
                  {guidance.map((line, index) => (
                    <li key={index} className="text-[13px] leading-relaxed text-foreground">
                      {line}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-accent/20 pt-2.5 text-[11px] leading-snug text-muted">
                  This is general study guidance based on your plan. It is not medical or mental-health advice.
                  Revisionary does not provide mental-health support. If you feel overwhelmed, talk to someone you trust
                  or a professional.
                </p>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                  Recent check-ins
                </p>
                {recent.length === 0 ? (
                  <p className="text-[13px] leading-relaxed text-muted">
                    No check-ins yet. This is optional — save one whenever it is useful.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {recent.map((entry) => (
                      <li key={entry.id} className="rounded-lg border border-border px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-[12px]">
                          <Badge variant="neutral">Prepared {entry.prepared}/5</Badge>
                          <Badge
                            variant={entry.workload >= 4 ? "warning" : "neutral"}
                          >
                            Workload {entry.workload}/5
                          </Badge>
                          {entry.prioritySubjectId ? (
                            <span className="text-muted">{getSubjectName(entry.prioritySubjectId)}</span>
                          ) : null}
                          <span className="ml-auto text-[11px] text-muted">{formatRelativeTime(entry.createdAt)}</span>
                        </div>
                        {entry.note ? (
                          <p className={cn("mt-1.5 text-[13px] leading-snug text-foreground")}>{entry.note}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
