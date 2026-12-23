"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  ChartColumn,
  CheckCircle2,
  FileText,
  GraduationCap,
  HeartPulse,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Lock,
  Network,
  Scale,
  Search,
  Send,
  Sparkles,
  SquarePen,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#practice", label: "Practice" },
  { href: "#learn", label: "AI workspace" },
  { href: "#plan", label: "Planning" },
];

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: GraduationCap,
    title: "AI tutor",
    description:
      "Ask subject-specific questions and work through difficult IB topics step by step. Follow-up prompts help you go deeper or ask for a simpler explanation.",
  },
  {
    icon: FileText,
    title: "Summaries and quizzes",
    description:
      "Turn notes into structured revision summaries with key terms. Generate quizzes with your chosen difficulty, format and question count.",
  },
  {
    icon: Network,
    title: "Mind maps and analogies",
    description:
      "Build and edit visual mind maps for a topic, and use simple comparisons to make abstract ideas click.",
  },
  {
    icon: SquarePen,
    title: "Past-paper practice",
    description:
      "Filter IB-style questions by subject, HL or SL, topic, subtopic, year, paper, type and difficulty. Save questions for later.",
  },
  {
    icon: CheckCircle2,
    title: "Mark schemes and feedback",
    description:
      "Reveal the mark scheme after you attempt a question, self-mark point by point, and request AI examiner feedback when connected.",
  },
  {
    icon: CalendarDays,
    title: "Planner and progress",
    description:
      "Plan tasks by subject and deadline, view your week, track topic mastery and accuracy, and reflect on your workload.",
  },
];

const MINI_NAV: { icon: LucideIcon; label: string; active?: boolean }[] = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: BookOpen, label: "Learn" },
  { icon: SquarePen, label: "Practice" },
  { icon: CalendarDays, label: "Planner" },
  { icon: ChartColumn, label: "Progress" },
];

const LEARN_TOOLS: { icon: LucideIcon; label: string; active?: boolean }[] = [
  { icon: GraduationCap, label: "AI Tutor", active: true },
  { icon: FileText, label: "Summarizer" },
  { icon: ListChecks, label: "Quiz Generator" },
  { icon: Lightbulb, label: "Analogies" },
  { icon: Network, label: "Mind Maps" },
  { icon: Sparkles, label: "Gap Diagnosis" },
  { icon: Brain, label: "Council View" },
];

function WindowFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface rev-shadow-lg">
      <div className="flex items-center gap-2 border-b border-border bg-surface-2/80 px-3.5 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        </span>
        <span className="mx-auto flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-1 text-[10px] font-medium text-muted">
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
          {label}
        </span>
        <span className="w-10" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

function HeroPreview() {
  const subjects = [
    { name: "Biology", value: 54, color: "#2f855a" },
    { name: "Chemistry", value: 51, color: "#6d4aa3" },
    { name: "Economics", value: 55, color: "#0f766e" },
    { name: "Math AA", value: 64, color: "#4338ca" },
  ];
  const deadlines = [
    { title: "Review membrane transport", meta: "Biology · Today", color: "#2f855a" },
    { title: "Economics IA commentary outline", meta: "Economics · Tomorrow", color: "#0f766e" },
  ];
  return (
    <WindowFrame label="revisionary.app/dashboard">
      <div className="flex h-[380px] sm:h-[410px]">
        {/* Mini sidebar */}
        <div className="hidden w-36 shrink-0 flex-col border-r border-border bg-surface-2/50 p-3 sm:flex">
          <div className="flex items-center gap-1.5 px-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent font-display text-sm font-semibold text-accent-foreground">
              R
            </span>
            <span className="font-display text-[15px] tracking-tight text-foreground">Revisionary</span>
          </div>
          <div className="mt-4 space-y-0.5">
            {MINI_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={
                    item.active
                      ? "flex items-center gap-2 rounded-md bg-accent-soft px-2 py-1.5 text-[11px] font-medium text-accent"
                      : "flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] text-muted"
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </div>
              );
            })}
          </div>
          <div className="mt-auto rounded-lg border border-border bg-surface p-2.5">
            <div className="flex items-center justify-between text-[10px] font-medium text-foreground">
              <span>Today&apos;s goal</span>
              <span className="tabular-nums text-muted">50m / 90m</span>
            </div>
            <ProgressBar value={56} size="sm" className="mt-1.5" />
          </div>
        </div>

        {/* Mini main */}
        <div className="min-w-0 flex-1 space-y-3 overflow-hidden p-4">
          <div>
            <p className="text-[10px] font-medium text-muted">Demo workspace · DP2 · May 2027</p>
            <p className="mt-0.5 font-display text-xl leading-tight tracking-tight text-foreground">
              Good afternoon, Alex.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-border bg-surface-2/60 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted">Mastery</p>
              <p className="mt-1 font-display text-lg leading-none text-foreground">58%</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2/60 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted">Due today</p>
              <p className="mt-1 font-display text-lg leading-none text-foreground">1</p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2/60 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-muted">Accuracy</p>
              <p className="mt-1 font-display text-lg leading-none text-foreground">75%</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-border p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">Subject progress</p>
              <ul className="mt-2 space-y-2">
                {subjects.map((s) => (
                  <li key={s.name}>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1.5 font-medium text-foreground">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}
                      </span>
                      <span className="tabular-nums text-muted">{s.value}%</span>
                    </div>
                    <ProgressBar value={s.value} size="sm" className="mt-1" />
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <div className="rounded-lg border border-border bg-accent text-accent-foreground p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-accent-foreground/75">
                  Next study activity
                </p>
                <p className="mt-1 text-[12px] font-semibold leading-snug">Review membrane transport</p>
                <p className="mt-0.5 text-[10px] text-accent-foreground/80">Biology · 45 min</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-accent-foreground px-2 py-1 text-[10px] font-medium text-accent">
                  Start session
                </span>
              </div>
              <ul className="space-y-1.5">
                {deadlines.map((d) => (
                  <li key={d.title} className="flex items-start gap-2 rounded-md border border-border px-2 py-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="min-w-0">
                      <span className="block truncate text-[10px] font-medium text-foreground">{d.title}</span>
                      <span className="block text-[9px] text-muted">{d.meta}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </WindowFrame>
  );
}

function PracticePreview() {
  const points = [
    "Phospholipids form a bilayer with heads facing outwards.",
    "Proteins are embedded in or associated with the bilayer.",
    "Cholesterol and glycoproteins are present; components move laterally.",
  ];
  return (
    <WindowFrame label="revisionary.app/practice/bio-q2">
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
            <span className="h-2 w-2 rounded-full bg-[#2f855a]" />
            Biology
          </span>
          <Badge variant="outline">SL</Badge>
          <Badge variant="neutral">Paper 2</Badge>
          <Badge variant="neutral">Original demo</Badge>
          <Badge variant="neutral" className="ml-auto">
            3 marks
          </Badge>
        </div>

        <div className="rounded-lg border border-border bg-surface-2/50 p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">Cell biology · 1.3</p>
          <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-foreground">
            Outline three features of the fluid mosaic model of the cell membrane.
          </p>
        </div>

        <div className="rounded-lg border border-border p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-foreground">Your answer</p>
            <Badge variant="success">Saved</Badge>
          </div>
          <div className="mt-2 space-y-1.5" aria-hidden="true">
            <div className="h-2 w-full rounded bg-border/70" />
            <div className="h-2 w-11/12 rounded bg-border/70" />
            <div className="h-2 w-3/5 rounded bg-border/70" />
          </div>
        </div>

        <div className="rounded-lg border border-accent/30 bg-accent-soft/40 p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-foreground">Mark scheme · self-marking</p>
            <span className="font-display text-lg leading-none text-foreground">
              3<span className="text-[12px] text-muted"> / 3</span>
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[11px] leading-snug text-foreground">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[10px] leading-snug text-muted">
          Reveal the mark scheme after you attempt the question. AI examiner feedback is formative, not an official IB
          grade.
        </p>
      </div>
    </WindowFrame>
  );
}

function LearnPreview() {
  return (
    <WindowFrame label="revisionary.app/learn">
      <div className="flex h-[380px] sm:h-[400px]">
        <div className="hidden w-40 shrink-0 flex-col gap-0.5 border-r border-border bg-surface-2/50 p-3 sm:flex">
          <p className="px-1.5 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">Learning tools</p>
          {LEARN_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.label}
                className={
                  tool.active
                    ? "flex items-center gap-2 rounded-md bg-accent-soft px-2 py-2 text-[11px] font-medium text-accent"
                    : "flex items-center gap-2 rounded-md px-2 py-2 text-[11px] text-muted"
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {tool.label}
              </div>
            );
          })}
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[12px] font-semibold text-foreground">AI Tutor</p>
              <p className="text-[10px] text-muted">Biology · Cell biology</p>
            </div>
            <Badge variant="warning">AI not connected</Badge>
          </div>

          <div className="mt-3 flex-1 space-y-2.5 overflow-hidden">
            <div className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-accent px-3 py-2 text-[11px] leading-snug text-accent-foreground">
              Explain the fluid mosaic model and give me an example.
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-dashed border-amber-300/80 bg-amber-50/60 px-3 py-2.5 dark:border-amber-500/25 dark:bg-amber-500/5">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <p className="text-[11px] leading-snug text-foreground">
                <span className="font-semibold">Setup needed.</span> Add{" "}
                <code className="rounded bg-black/5 px-1 font-mono text-[10px] dark:bg-white/10">OPENROUTER_API_KEY</code>{" "}
                on the server to enable tutor replies. Your question is saved, and no placeholder answer is shown.
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface-2/50 px-3 py-2.5 text-[11px] text-muted">
              <p className="font-medium text-foreground">Also in the workspace</p>
              <p className="mt-1 leading-snug">
                Summarizer · Quiz Generator · Analogies · Mind Maps · Gap Diagnosis · Council View
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-end gap-2 border-t border-border pt-3">
            <div className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-[11px] text-muted">
              Ask a question about this subject or topic…
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </WindowFrame>
  );
}

function PlanPreview() {
  const days = [
    { day: "Mon", tasks: [{ title: "Review membrane transport", meta: "45m", color: "#2f855a" }, { title: "Calculus practice set", meta: "50m", color: "#4338ca", done: true }] },
    { day: "Tue", tasks: [{ title: "Economics IA outline", meta: "50m", color: "#0f766e" }] },
    { day: "Wed", tasks: [{ title: "Organic reaction pathways", meta: "40m", color: "#6d4aa3" }] },
    { day: "Thu", tasks: [{ title: "Market failure mind map", meta: "30m", color: "#0f766e" }] },
    { day: "Fri", tasks: [] },
  ];
  return (
    <WindowFrame label="revisionary.app/plan">
      <div className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12px] font-semibold text-foreground">Weekly planner</p>
            <p className="text-[10px] text-muted">Tasks placed by deadline · click to edit</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-muted">‹</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border text-muted">›</span>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {days.map((d, index) => (
            <div
              key={d.day}
              className={
                index === 0
                  ? "flex min-h-[220px] flex-col rounded-lg border border-accent/50 bg-accent-soft/30 p-1.5"
                  : "flex min-h-[220px] flex-col rounded-lg border border-border bg-surface-2/40 p-1.5"
              }
            >
              <div className="flex items-baseline justify-between px-1 pb-1.5">
                <span className={index === 0 ? "text-[9px] font-semibold uppercase text-accent" : "text-[9px] font-semibold uppercase text-muted"}>
                  {d.day}
                </span>
                <span className="text-[10px] tabular-nums text-muted">{20 + index}</span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                {d.tasks.map((task) => (
                  <div
                    key={task.title}
                    style={{ borderLeftColor: task.color }}
                    className={`rounded-md border border-l-[3px] border-border bg-surface px-1.5 py-1.5 ${task.done ? "opacity-60" : ""}`}
                  >
                    <p className={`text-[10px] font-medium leading-snug ${task.done ? "text-muted line-through" : "text-foreground"}`}>
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[9px] text-muted">{task.done ? "Done" : task.meta}</p>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex h-5 items-center justify-center rounded-md border border-dashed border-border text-[9px] text-muted">
                + Add
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-muted">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1">
            <Target className="h-3 w-3 text-accent" aria-hidden="true" />
            Smart recommendations included
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1">
            <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
            AI recommendations when connected
          </span>
        </div>
      </div>
    </WindowFrame>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">{eyebrow}</p>
      <h2 className="mt-2 font-display text-[30px] leading-tight tracking-tight text-foreground sm:text-[36px]">{title}</h2>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p>
    </div>
  );
}

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Revisionary home">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-lg font-semibold leading-none text-accent-foreground">
              R
            </span>
            <span className="font-display text-[20px] tracking-tight text-foreground">Revisionary</span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-[13px] font-medium text-muted transition-colors hover:text-foreground">
                {link.label}
              </a>
            ))}
          </nav>
          <Link href="/dashboard" className={buttonStyles({ variant: "primary", size: "sm" })}>
            Open workspace
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] rev-grid-bg opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <Badge variant="accent">For IB Diploma Programme students</Badge>
            <h1 className="mt-4 font-display text-[40px] leading-[1.06] tracking-tight text-foreground sm:text-[56px]">
              Your entire IB revision system. <span className="text-accent">One workspace.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-muted sm:text-[17px]">
              Learn smarter, practice with IB-style questions, organize your revision, and understand exactly where you
              need to improve.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/dashboard" className={buttonStyles({ variant: "primary", size: "lg" })}>
                Open the demo workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/practice" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                Explore practice
              </Link>
            </div>
            <p className="mt-4 text-[12px] text-muted">
              No account needed · Demo workspace included · Data saved on this device
            </p>
          </div>
          <div className="animate-fade-up">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-t border-border bg-surface/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            eyebrow="One system"
            title="From first lesson to final paper"
            description="Revisionary connects the whole revision process. Understand a concept, organise it, practise it, plan it and see your progress — without switching between tools."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="p-5 transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:rev-shadow-lg">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3.5 text-[15px] font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Practice showcase */}
      <section id="practice" className="scroll-mt-20 border-t border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Practice"
              title="Practise IB-style questions without switching tabs"
              description="A searchable question library built for real exam preparation. Filter the way you actually revise, write full answers and learn from the mark scheme."
            />
            <ul className="mt-6 space-y-3">
              {[
                "Filter by subject, HL or SL, topic, subtopic, year, paper, question type and difficulty.",
                "Write your answer, save drafts and mark questions for later.",
                "Reveal the mark scheme after attempting, then self-mark point by point.",
                "Request AI examiner feedback when an AI provider is connected.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/practice" className={buttonStyles({ variant: "secondary", size: "md", className: "mt-7" })}>
              Browse the question library
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              Demo questions are original Revisionary content, not official IB past papers. The library architecture is
              ready for licensed or student-uploaded questions.
            </p>
          </div>
          <PracticePreview />
        </div>
      </section>

      {/* Learn showcase */}
      <section id="learn" className="scroll-mt-20 border-t border-border bg-surface/40 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div className="lg:order-2">
            <SectionHeading
              eyebrow="AI learning workspace"
              title="Study tools that explain, not just answer"
              description="Pick a subject and topic, then choose a tool. Every feature is designed around learning the IB way: step by step, with feedback and room to ask why."
            />
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {[
                { icon: GraduationCap, label: "Tutor for any selected subject" },
                { icon: FileText, label: "Summaries with key terms" },
                { icon: ListChecks, label: "Configurable quiz generator" },
                { icon: Lightbulb, label: "Analogies with limits" },
                { icon: Network, label: "Editable mind maps" },
                { icon: Sparkles, label: "Knowledge gap diagnosis" },
                { icon: Brain, label: "Council with expert lenses" },
                { icon: Scale, label: "Formative examiner feedback" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5 text-[13px] text-foreground">
                    <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    {item.label}
                  </div>
                );
              })}
            </div>
            <p className="mt-5 flex items-start gap-2 text-[12px] leading-relaxed text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              AI requests go through secure server routes. Where no provider key is set, the workspace stays in a clear
              setup state and never shows invented answers.
            </p>
          </div>
          <div className="lg:order-1">
            <LearnPreview />
          </div>
        </div>
      </section>

      {/* Plan showcase */}
      <section id="plan" className="scroll-mt-20 border-t border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Study planner"
              title="Turn revision into a plan you can follow"
              description="Add tasks by subject and topic, set deadlines and priorities, and see your week at a glance. The planner stays useful even before any AI is connected."
            />
            <ul className="mt-6 space-y-3">
              {[
                "Daily view for today's tasks, sessions and overdue work.",
                "Weekly calendar with tasks placed on their deadline day.",
                "Local smart suggestions based on deadlines, mastery and workload.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/plan" className={buttonStyles({ variant: "secondary", size: "md", className: "mt-7" })}>
              Open the study planner
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <PlanPreview />
        </div>
      </section>

      {/* Progress & wellbeing */}
      <section className="border-t border-border bg-surface/40 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <SectionHeading
                eyebrow="Progress and wellbeing"
                title="Built for sustainable revision"
                description="Progress should help you decide what to do next, and your workload should stay realistic. Revisionary shows honest signals from your own activity and keeps check-ins optional."
              />
              <Link href="/progress" className={buttonStyles({ variant: "ghost", size: "md", className: "mt-5 -ml-2" })}>
                See progress and reflection
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="space-y-3">
              {[
                {
                  icon: ChartColumn,
                  title: "Mastery by topic",
                  description: "See topic-level mastery, practice accuracy and study time from your local activity rather than one vague score.",
                },
                {
                  icon: CalendarDays,
                  title: "Realistic planning",
                  description: "Daily and weekly views make workload visible, so you can move tasks before they become overdue.",
                },
                {
                  icon: HeartPulse,
                  title: "Optional reflection",
                  description: "A short, private check-in on readiness and workload. It is not therapy or medical advice, and it is never required.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5 rounded-xl border border-border bg-surface p-4 rev-shadow">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-[14px] font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-7 rounded-2xl bg-accent p-7 text-accent-foreground sm:p-10 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-[30px] leading-tight tracking-tight sm:text-[36px]">
                Your next revision session starts here.
              </h2>
              <p className="mt-2.5 max-w-xl text-[14px] leading-relaxed opacity-85">
                Open the demo workspace and try every part of Revisionary with sample IB subjects, a realistic plan and
                original practice questions.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-surface px-5 text-sm font-medium text-foreground rev-shadow transition-colors hover:bg-surface-2"
              >
                Open dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/learn" className="text-sm font-medium underline underline-offset-4 hover:opacity-80">
                Explore Learn
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-8 md:flex-row">
            <div className="max-w-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-lg font-semibold leading-none text-accent-foreground">
                  R
                </span>
                <span className="font-display text-[20px] tracking-tight text-foreground">Revisionary</span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                A revision workspace for IB Diploma Programme students. Everything you need to master the IB, in one
                place.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8 text-[13px] sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Workspace</p>
                <ul className="mt-2.5 space-y-2">
                  {[
                    { href: "/dashboard", label: "Dashboard" },
                    { href: "/learn", label: "Learn" },
                    { href: "/practice", label: "Practice" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-foreground transition-colors hover:text-accent">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Plan and track</p>
                <ul className="mt-2.5 space-y-2">
                  {[
                    { href: "/plan", label: "Study Planner" },
                    { href: "/progress", label: "Progress" },
                    { href: "/settings", label: "Settings" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-foreground transition-colors hover:text-accent">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Note</p>
                <p className="mt-2.5 text-[12px] leading-relaxed text-muted">
                  Demo content is original and is not official IB material. Revisionary is not affiliated with the
                  International Baccalaureate Organization.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-6 text-[12px] text-muted">
            <span>© {new Date().getFullYear()} Revisionary</span>
            <span className="inline-flex items-center gap-1.5">
              <Search className="h-3 w-3" aria-hidden="true" />
              Try the workspace search with Ctrl + K
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
