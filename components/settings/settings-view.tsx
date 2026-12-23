"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Download, RotateCcw, Save, Upload } from "lucide-react";
import type { AcademicLevel, SubjectLevel, ThemePreference } from "@/types";
import { useAppData } from "@/lib/store";
import { useAiStatus } from "@/lib/ai/client";
import { SUBJECT_GROUPS, SUBJECTS } from "@/lib/data/subjects";
import { getCompletedTaskCount, getPracticeStats } from "@/lib/analytics";
import { cn, downloadTextFile, formatMinutes, todayISO } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label, Segmented, Select, Switch } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

const EXAM_SESSIONS = ["May 2026", "November 2026", "May 2027", "November 2027", "May 2028", "November 2028"];

export function SettingsView() {
  const {
    data,
    updateProfile,
    setSubjects,
    updateSettings,
    resetAll,
    exportData,
    importData,
    deleteMaterial,
  } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const importInputRef = useRef<HTMLInputElement>(null);
  const [resetOpen, setResetOpen] = useState(false);

  // ---------------- Profile ----------------
  const [profileForm, setProfileForm] = useState({
    name: data.profile.name,
    academicLevel: data.profile.academicLevel,
    school: data.profile.school,
    examSession: data.profile.examSession,
    targetScore: data.profile.targetScore,
  });

  const examSessionOptions = useMemo(() => {
    const set = new Set(EXAM_SESSIONS);
    if (data.profile.examSession) set.add(data.profile.examSession);
    return Array.from(set);
  }, [data.profile.examSession]);

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    const name = profileForm.name.trim();
    if (name.length === 0) {
      toast({ title: "Add your name", variant: "error" });
      return;
    }
    if (!Number.isFinite(profileForm.targetScore) || profileForm.targetScore < 24 || profileForm.targetScore > 45) {
      toast({ title: "Target score must be between 24 and 45", description: "The IB Diploma is scored out of 45 points.", variant: "error" });
      return;
    }
    updateProfile({
      name,
      academicLevel: profileForm.academicLevel,
      school: profileForm.school.trim(),
      examSession: profileForm.examSession,
      targetScore: Math.round(profileForm.targetScore),
    });
    toast({ title: "Profile saved", description: "Your dashboard greeting and context are updated.", variant: "success" });
  };

  // ---------------- Subjects ----------------
  const hlCount = data.profile.subjects.filter((s) => s.level === "HL").length;
  const slCount = data.profile.subjects.filter((s) => s.level === "SL").length;
  const coreCount = data.profile.subjects.filter((s) => s.level === "Core").length;

  const toggleSubject = (subjectId: string, hasHLSL: boolean) => {
    const existing = data.profile.subjects.find((s) => s.subjectId === subjectId);
    if (existing) {
      setSubjects(data.profile.subjects.filter((s) => s.subjectId !== subjectId));
    } else {
      setSubjects([...data.profile.subjects, { subjectId, level: hasHLSL ? "SL" : "Core" }]);
    }
  };

  const setSubjectLevel = (subjectId: string, level: SubjectLevel) => {
    setSubjects(data.profile.subjects.map((s) => (s.subjectId === subjectId ? { ...s, level } : s)));
  };

  // ---------------- Data ----------------
  const practiceStats = getPracticeStats(data);

  const handleExport = () => {
    downloadTextFile(`revisionary-export-${todayISO()}.json`, exportData());
    toast({ title: "Export downloaded", description: "Your workspace data was saved as a JSON file.", variant: "success" });
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const result = importData(text);
      if (result.ok) {
        toast({ title: "Data imported", description: "Your workspace was replaced with the imported file.", variant: "success" });
      } else {
        toast({ title: "Import failed", description: result.message, variant: "error" });
      }
    };
    reader.onerror = () => toast({ title: "Could not read the file", variant: "error" });
    reader.readAsText(file);
  };

  const handleReset = () => {
    resetAll();
    setResetOpen(false);
    setProfileForm({
      name: "Alex Morgan",
      academicLevel: "DP2",
      school: "Northbridge Academy",
      examSession: "May 2027",
      targetScore: 40,
    });
    toast({ title: "Demo data restored", description: "All local changes were cleared.", variant: "success" });
  };

  const dataStats: { label: string; value: number }[] = [
    { label: "Tasks", value: data.tasks.length },
    { label: "Study sessions", value: data.sessions.length },
    { label: "Practice answers", value: Object.keys(data.attempts).length },
    { label: "Saved questions", value: practiceStats.savedCount },
    { label: "Mind maps", value: data.mindmaps.length },
    { label: "Quizzes", value: data.quizzes.length },
    { label: "Materials", value: data.materials.length },
    { label: "Tutor conversations", value: data.conversations.length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] leading-tight tracking-tight text-foreground">Settings</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Personalise your profile, IB subjects, study preferences, appearance and local data.
          </p>
        </div>
        <Badge variant="neutral">Saved on this device</Badge>
      </div>

      {/* Profile */}
      <Card id="profile" className="scroll-mt-24">
        <CardHeader>
          <div>
            <CardTitle>Student profile</CardTitle>
            <p className="mt-1 text-[13px] text-muted">Used for your greeting and academic context.</p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="profile-name">
                <Input
                  id="profile-name"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  maxLength={60}
                />
              </Field>
              <Field label="School (optional)" htmlFor="profile-school">
                <Input
                  id="profile-school"
                  value={profileForm.school}
                  onChange={(e) => setProfileForm((f) => ({ ...f, school: e.target.value }))}
                  placeholder="Your school"
                  maxLength={80}
                />
              </Field>
              <div className="space-y-1.5">
                <Label>Academic level</Label>
                <Segmented
                  options={[
                    { value: "DP1", label: "DP1 (first year)" },
                    { value: "DP2", label: "DP2 (second year)" },
                  ]}
                  value={profileForm.academicLevel}
                  onChange={(value) =>
                    setProfileForm((f) => ({ ...f, academicLevel: value as AcademicLevel }))
                  }
                />
              </div>
              <Field label="Exam session" htmlFor="profile-session">
                <Select
                  id="profile-session"
                  value={profileForm.examSession}
                  onChange={(e) => setProfileForm((f) => ({ ...f, examSession: e.target.value }))}
                >
                  {examSessionOptions.map((session) => (
                    <option key={session} value={session}>
                      {session}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Target score (out of 45)"
                htmlFor="profile-target"
                hint="The IB Diploma is scored out of 45 points."
              >
                <Input
                  id="profile-target"
                  type="number"
                  min={24}
                  max={45}
                  value={profileForm.targetScore}
                  onChange={(e) => setProfileForm((f) => ({ ...f, targetScore: Number(e.target.value) }))}
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">
                <Save className="h-4 w-4" aria-hidden="true" />
                Save profile
              </Button>
              <p className="text-[12px] text-muted">A realistic demo profile is pre-filled. No account is needed.</p>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Subjects */}
      <Card id="subjects" className="scroll-mt-24">
        <CardHeader className="flex-wrap gap-3">
          <div>
            <CardTitle>Subjects and levels</CardTitle>
            <p className="mt-1 max-w-2xl text-[13px] leading-snug text-muted">
              Choose your own combination from the IB Diploma Programme subject groups. Most students take three HL and
              three SL subjects, plus TOK. Changes save immediately.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{hlCount} HL</Badge>
            <Badge variant="outline">{slCount} SL</Badge>
            {coreCount > 0 ? <Badge variant="outline">{coreCount} Core</Badge> : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {hlCount !== 3 ? (
            <div
              className={cn(
                "rounded-lg border px-3.5 py-2.5 text-[13px] leading-snug",
                hlCount < 3
                  ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200"
                  : "border-border bg-surface-2 text-muted",
              )}
            >
              You currently have {hlCount} HL {hlCount === 1 ? "subject" : "subjects"}. Most IB students take three HL
              subjects (some take four). This is only a guide — your school sets your programme.
            </div>
          ) : null}

          {SUBJECT_GROUPS.map((group) => {
            const groupSubjects = SUBJECTS.filter((s) => s.groupNumber === group.number);
            if (groupSubjects.length === 0) return null;
            return (
              <div key={group.number}>
                <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-[13px] font-semibold text-foreground">
                    {group.number === 0 ? "Core" : `Group ${group.number} · ${group.name}`}
                  </h3>
                  <span className="text-[12px] text-muted">{group.description}</span>
                </div>
                <div className="grid gap-1.5 md:grid-cols-2">
                  {groupSubjects.map((subject) => {
                    const selected = data.profile.subjects.find((s) => s.subjectId === subject.id);
                    return (
                      <div
                        key={subject.id}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors",
                          selected ? "border-accent/40 bg-accent-soft/40" : "border-border bg-surface",
                        )}
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={Boolean(selected)}
                          aria-label={`${selected ? "Remove" : "Add"} ${subject.name}`}
                          onClick={() => toggleSubject(subject.id, subject.hasHLSL)}
                          className={cn(
                            "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            selected
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-border-strong bg-surface text-transparent hover:border-accent",
                          )}
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">
                          {subject.name}
                        </span>
                        {selected ? (
                          subject.hasHLSL ? (
                            <Segmented
                              size="sm"
                              className="w-[100px] shrink-0"
                              options={[
                                { value: "HL", label: "HL" },
                                { value: "SL", label: "SL" },
                              ]}
                              value={selected.level === "Core" ? "SL" : selected.level}
                              onChange={(value) => setSubjectLevel(subject.id, value as SubjectLevel)}
                            />
                          ) : (
                            <Badge variant="neutral" className="shrink-0">
                              Core
                            </Badge>
                          )
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Preferences + appearance */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card id="preferences" className="scroll-mt-24">
          <CardHeader>
            <div>
              <CardTitle>Study preferences</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Used for your daily goal and new task defaults.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Daily study goal" htmlFor="pref-goal" hint={`Currently ${formatMinutes(data.settings.dailyGoalMins)} per day.`}>
              <Select
                id="pref-goal"
                value={String(data.settings.dailyGoalMins)}
                onChange={(e) => updateSettings({ dailyGoalMins: Number(e.target.value) })}
              >
                {[30, 45, 60, 90, 120, 180].map((mins) => (
                  <option key={mins} value={String(mins)}>
                    {formatMinutes(mins)} per day
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Preferred session length"
              htmlFor="pref-session"
              hint="Used as the default duration for new planner tasks."
            >
              <Select
                id="pref-session"
                value={String(data.settings.preferredSessionMins)}
                onChange={(e) => updateSettings({ preferredSessionMins: Number(e.target.value) })}
              >
                {[15, 25, 30, 45, 60, 90].map((mins) => (
                  <option key={mins} value={String(mins)}>
                    {mins} minutes
                  </option>
                ))}
              </Select>
            </Field>
            <p className="text-[12px] text-muted">Changes save automatically.</p>
          </CardContent>
        </Card>

        <Card id="appearance" className="scroll-mt-24">
          <CardHeader>
            <div>
              <CardTitle>Appearance</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Choose a light or dark interface, or follow your system.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Theme</Label>
              <Segmented
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                  { value: "system", label: "System" },
                ]}
                value={data.settings.theme}
                onChange={(value) => updateSettings({ theme: value as ThemePreference })}
              />
              <p className="text-[12px] leading-snug text-muted">
                You can also switch theme quickly from the top bar. The choice is stored on this device.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2/60 p-3.5">
              <p className="text-[12px] leading-relaxed text-muted">
                Revisionary uses a calm academic palette in both themes so long study sessions stay easy on the eyes.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications + AI */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card id="notifications" className="scroll-mt-24">
          <CardHeader>
            <div>
              <CardTitle>Notifications</CardTitle>
              <p className="mt-1 text-[13px] text-muted">Control the in-app notifications you see in the top bar.</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Switch
              id="notif-deadlines"
              checked={data.settings.notifications.deadlines}
              onChange={(value) => updateSettings({ notifications: { deadlines: value } })}
              label="Deadline alerts"
              description="Notices when a task is due soon or overdue."
            />
            <Switch
              id="notif-study"
              checked={data.settings.notifications.studyReminders}
              onChange={(value) => updateSettings({ notifications: { studyReminders: value } })}
              label="Study reminders"
              description="Gentle reminders about planned sessions."
            />
            <Switch
              id="notif-weekly"
              checked={data.settings.notifications.weeklySummary}
              onChange={(value) => updateSettings({ notifications: { weeklySummary: value } })}
              label="Weekly summary"
              description="A short recap of your study time and completed tasks."
            />
            <p className="border-t border-border pt-3 text-[12px] leading-snug text-muted">
              These settings control in-app notices only. Email delivery is not connected yet.
            </p>
          </CardContent>
        </Card>

        <Card id="ai" className="scroll-mt-24">
          <CardHeader>
            <div>
              <CardTitle>AI connection</CardTitle>
              <p className="mt-1 text-[13px] text-muted">
                AI tools run through server-side routes. Keys never reach the browser.
              </p>
            </div>
            <Badge variant={aiStatus?.configured ? "success" : aiStatus === null ? "neutral" : "warning"}>
              {aiStatus === null ? "Checking…" : aiStatus.configured ? "Connected" : "Not connected"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiStatus?.configured ? (
              <div className="rounded-lg border border-border bg-surface-2/60 p-3.5 text-[13px] leading-relaxed text-foreground">
                OpenRouter is connected with model{" "}
                <span className="font-mono text-[12px]">{aiStatus.model}</span>. The tutor, summarizer, quiz, analogy,
                mind map, diagnosis, council and examiner tools are available.
              </div>
            ) : (
              <AiSetupNotice feature="all AI learning tools" />
            )}
            <p className="text-[12px] leading-snug text-muted">
              You can change the model at any time with the <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">OPENROUTER_MODEL</code>{" "}
              environment variable and a server restart.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data */}
      <Card id="data" className="scroll-mt-24">
        <CardHeader>
          <div>
            <CardTitle>Data and saved content</CardTitle>
            <p className="mt-1 text-[13px] text-muted">
              Everything is stored in this browser with LocalStorage. Nothing is uploaded or synced.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {dataStats.map((stat) => (
              <div key={stat.label} className="rounded-lg border border-border bg-surface-2/60 px-3 py-2.5">
                <p className="font-display text-2xl leading-none text-foreground">{stat.value}</p>
                <p className="mt-1.5 text-[11px] leading-snug text-muted">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Export data (.json)
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <Button variant="secondary" onClick={() => importInputRef.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import data
            </Button>
            <Button variant="secondary" onClick={() => setResetOpen(true)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset demo data
            </Button>
          </div>

          {data.materials.length > 0 ? (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                Saved materials ({data.materials.length})
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {data.materials.map((material) => (
                  <li
                    key={material.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[12px]"
                  >
                    <span className="max-w-[220px] truncate text-foreground">{material.title}</span>
                    <span className="text-muted">
                      {material.kind === "summary" ? "AI summary" : material.kind === "upload" ? "Upload" : "Notes"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMaterial(material.id);
                        toast({ title: "Material deleted", description: material.title, variant: "default" });
                      }}
                      aria-label={`Delete material "${material.title}"`}
                      className="ml-0.5 text-muted transition-colors hover:text-rose-600 cursor-pointer"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="border-t border-border pt-3 text-[12px] leading-snug text-muted">
            Completed tasks: {getCompletedTaskCount(data)}. Clearing browser storage removes your local changes and
            restores the demo workspace.
          </p>
        </CardContent>
      </Card>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        description="This deletes your local changes and restores the original demo workspace."
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset data
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-muted">
          Your tasks, saved answers, mind maps, quizzes, materials, reflections and settings on this device will be
          replaced with the demo data. Export first if you want a copy.
        </p>
      </Modal>
    </div>
  );
}
