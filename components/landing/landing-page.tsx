"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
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
  Menu,
  Network,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  SquarePen,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Logo, LogoMark } from "@/components/ui/logo";
import { OrbitalBackground } from "@/components/visuals/orbital-background";
import { Reveal } from "@/components/visuals/reveal";
import { Tilt } from "@/components/visuals/tilt";
import { CountUp } from "@/components/visuals/count-up";
import { PRACTICE_QUESTIONS } from "@/lib/data/questions";
import { SUBJECTS, SUBJECT_GROUPS, TOPICS } from "@/lib/data/subjects";

const NAV_LINKS = [
  { href: "#product", label: "Product" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#subjects", label: "Subjects" },
];

const LEARN_TOOLS: { icon: LucideIcon; label: string }[] = [
  { icon: GraduationCap, label: "AI Tutor" },
  { icon: FileText, label: "Summarizer" },
  { icon: ListChecks, label: "Quiz Generator" },
  { icon: Lightbulb, label: "Analogies" },
  { icon: Network, label: "Mind Maps" },
  { icon: Sparkles, label: "Gap Diagnosis" },
  { icon: Scale, label: "Council View" },
];

const MINI_NAV: { icon: LucideIcon; label: string; active?: boolean }[] = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: BookOpen, label: "Learn" },
  { icon: SquarePen, label: "Practice" },
  { icon: CalendarDays, label: "Planner" },
  { icon: ChartColumn, label: "Progress" },
];

const BENTO_FEATURES: {
  icon: LucideIcon;
  title: string;
  description: string;
  span: string;
  points?: string[];
  accent?: string;
}[] = [
  {
    icon: Sparkles,
    title: "AI learning workspace",
    description:
      "Seven focused tools in one place. Pick a subject and topic, then learn step by step with a tutor, summaries, quizzes, analogies, mind maps, gap diagnosis and multi-perspective council views.",
    span: "lg:col-span-2",
    points: ["Tutor for any selected subject", "Summaries with key terms", "Quizzes you configure", "Analogies with limits"],
    accent: "from-cyan-400/25 to-indigo-500/20",
  },
  {
    icon: SquarePen,
    title: "Exam-style practice",
    description:
      "A searchable question library. Filter by subject, level, topic, paper, type and difficulty, write full answers and save questions for later.",
    span: "lg:col-span-1",
    accent: "from-sky-400/25 to-cyan-500/10",
  },
  {
    icon: CheckCircle2,
    title: "Mark schemes & examiner feedback",
    description:
      "Reveal the mark scheme after you attempt a question, self-mark point by point, and request formative AI examiner feedback when connected.",
    span: "lg:col-span-1",
    accent: "from-emerald-400/20 to-cyan-500/10",
  },
  {
    icon: Network,
    title: "Mind maps & analogies",
    description:
      "Build editable visual maps for a topic, and use simple comparisons to make abstract ideas click.",
    span: "lg:col-span-1",
    accent: "from-indigo-400/25 to-fuchsia-500/10",
  },
  {
    icon: CalendarDays,
    title: "Planner & progress analytics",
    description:
      "Plan tasks by subject and deadline, see your week at a glance, then track mastery, accuracy and study time from your own activity.",
    span: "lg:col-span-1",
    accent: "from-violet-400/25 to-cyan-500/10",
  },
];

const STEPS: { number: string; title: string; description: string; icon: LucideIcon }[] = [
  {
    number: "01",
    title: "Choose your subjects",
    description: "Select your HL, SL and Core combination. The workspace adapts to what you actually study.",
    icon: BookOpen,
  },
  {
    number: "02",
    title: "Learn difficult concepts",
    description: "Use the tutor, summaries, analogies and mind maps to turn weak topics into clear notes.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Practise and self-mark",
    description: "Attempt IB-style questions, reveal mark schemes and get examiner-style feedback.",
    icon: SquarePen,
  },
  {
    number: "04",
    title: "Plan and see progress",
    description: "Organise sessions, then follow mastery, accuracy and study time to decide what to do next.",
    icon: ChartColumn,
  },
];

/* -------------------------------------------------------------------------- */
/*                              Product previews                              */
/* -------------------------------------------------------------------------- */

function WindowFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rev-window w-full min-w-0 overflow-hidden ${className ?? ""}`}>
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </span>
        <span className="mx-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-medium text-slate-400">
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
    { name: "Biology", value: 54, color: "#34d399" },
    { name: "Chemistry", value: 51, color: "#a78bfa" },
    { name: "Economics", value: 55, color: "#22d3ee" },
    { name: "Math AA", value: 64, color: "#818cf8" },
  ];
  const deadlines = [
    { title: "Review membrane transport", meta: "Biology · Today", color: "#34d399" },
    { title: "Economics IA commentary outline", meta: "Economics · Tomorrow", color: "#22d3ee" },
  ];
  return (
    <WindowFrame label="revisionary.app/dashboard">
      <div className="flex h-[400px] bg-[#070c18] sm:h-[440px]">
        {/* Mini sidebar */}
        <div className="hidden w-36 shrink-0 flex-col border-r border-white/[0.07] bg-white/[0.02] p-3 sm:flex">
          <div className="flex items-center gap-1.5 px-1">
            <LogoMark className="h-6 w-6 rounded-lg" />
            <span className="font-display text-[14px] font-semibold tracking-tight text-white">Revisionary</span>
          </div>
          <div className="mt-4 space-y-0.5">
            {MINI_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={
                    item.active
                      ? "flex items-center gap-2 rounded-lg bg-cyan-400/10 px-2 py-1.5 text-[11px] font-medium text-cyan-300 ring-1 ring-inset ring-cyan-400/20"
                      : "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] text-slate-500"
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.label}
                </div>
              );
            })}
          </div>
          <div className="mt-auto rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
            <div className="flex items-center justify-between text-[10px] font-medium text-slate-200">
              <span>Today&apos;s goal</span>
              <span className="tabular-nums text-slate-400">50m / 90m</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[56%] rounded-full bg-gradient-to-r from-cyan-400 to-indigo-400" />
            </div>
          </div>
        </div>

        {/* Mini main */}
        <div className="min-w-0 flex-1 space-y-3 overflow-hidden p-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-cyan-400/80">Demo workspace · DP2</p>
              <p className="mt-0.5 font-display text-xl font-semibold leading-tight tracking-tight text-white">
                Good afternoon, Alex.
              </p>
            </div>
            <span className="hidden rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[9px] font-medium text-emerald-300 sm:inline">
              May 2027 · 156 days
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Mastery", value: "58%" },
              { label: "Due today", value: "1" },
              { label: "Accuracy", value: "75%" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-500">{stat.label}</p>
                <p className="mt-1 font-display text-lg font-semibold leading-none text-white">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">Subject progress</p>
              <ul className="mt-2.5 space-y-2">
                {subjects.map((s) => (
                  <li key={s.name}>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="flex items-center gap-1.5 font-medium text-slate-200">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}
                      </span>
                      <span className="tabular-nums text-slate-400">{s.value}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${s.value}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2.5">
              <div className="rounded-xl border border-cyan-400/25 bg-[linear-gradient(140deg,rgba(34,211,238,0.18),rgba(99,102,241,0.16))] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-cyan-200/90">
                  Next study activity
                </p>
                <p className="mt-1 text-[12px] font-semibold leading-snug text-white">Review membrane transport</p>
                <p className="mt-0.5 text-[10px] text-slate-300">Biology · 45 min</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-lg bg-cyan-300 px-2 py-1 text-[10px] font-semibold text-[#04131c]">
                  Start session
                </span>
              </div>
              <ul className="space-y-1.5">
                {deadlines.map((d) => (
                  <li key={d.title} className="flex items-start gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 py-1.5">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="min-w-0">
                      <span className="block truncate text-[10px] font-medium text-slate-200">{d.title}</span>
                      <span className="block text-[9px] text-slate-500">{d.meta}</span>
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

function LearnPreview() {
  return (
    <WindowFrame label="revisionary.app/learn">
      <div className="flex h-[330px] bg-[#070c18] sm:h-[360px]">
        <div className="hidden w-36 shrink-0 flex-col gap-0.5 border-r border-white/[0.07] bg-white/[0.02] p-3 sm:flex">
          <p className="px-1.5 pb-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
            Learning tools
          </p>
          {LEARN_TOOLS.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.label}
                className={
                  index === 0
                    ? "flex items-center gap-2 rounded-lg bg-cyan-400/10 px-2 py-2 text-[11px] font-medium text-cyan-300 ring-1 ring-inset ring-cyan-400/20"
                    : "flex items-center gap-2 rounded-lg px-2 py-2 text-[11px] text-slate-500"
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
              <p className="text-[12px] font-semibold text-white">AI Tutor</p>
              <p className="text-[10px] text-slate-500">Biology · Cell biology</p>
            </div>
            <Badge variant="warning">AI not connected</Badge>
          </div>

          <div className="mt-3 flex-1 space-y-2.5 overflow-hidden">
            <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-[linear-gradient(135deg,#67e8f9,#22d3ee)] px-3 py-2 text-[11px] font-medium leading-snug text-[#04131c]">
              Explain the fluid mosaic model and give me an example.
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-dashed border-amber-400/30 bg-amber-400/[0.06] px-3 py-2.5">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <p className="text-[11px] leading-snug text-slate-300">
                <span className="font-semibold text-slate-100">Setup needed.</span> Add{" "}
                <code className="rounded bg-white/10 px-1 font-mono text-[10px] text-cyan-200">OPENROUTER_API_KEY</code>{" "}
                on the server to enable tutor replies. Your question is saved, and no placeholder answer is shown.
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-[11px] text-slate-400">
              <p className="font-medium text-slate-200">Also in the workspace</p>
              <p className="mt-1 leading-snug">
                Summarizer · Quiz Generator · Analogies · Mind Maps · Gap Diagnosis · Council View
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-end gap-2 border-t border-white/[0.07] pt-3">
            <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-500">
              Ask a question about this subject or topic…
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-300 text-[#04131c]">
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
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
      <div className="space-y-3 bg-[#070c18] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            Biology
          </span>
          <Badge variant="outline">SL</Badge>
          <Badge variant="neutral">Paper 2</Badge>
          <Badge variant="neutral">Original demo</Badge>
          <Badge variant="neutral" className="ml-auto">
            3 marks
          </Badge>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-400/80">Cell biology · 1.3</p>
          <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-slate-100">
            Outline three features of the fluid mosaic model of the cell membrane.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-100">Your answer</p>
            <Badge variant="success">Saved</Badge>
          </div>
          <div className="mt-2.5 space-y-1.5" aria-hidden="true">
            <div className="h-2 w-full rounded bg-white/10" />
            <div className="h-2 w-11/12 rounded bg-white/10" />
            <div className="h-2 w-3/5 rounded bg-white/10" />
          </div>
        </div>

        <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/[0.06] p-3">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-100">Mark scheme · self-marking</p>
            <span className="font-display text-lg font-semibold leading-none text-white">
              3<span className="text-[12px] text-slate-400"> / 3</span>
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-[11px] leading-snug text-slate-200">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[10px] leading-snug text-slate-500">
          Reveal the mark scheme after you attempt the question. AI examiner feedback is formative, not an official IB
          grade.
        </p>
      </div>
    </WindowFrame>
  );
}

function PlanPreview() {
  const days = [
    {
      day: "Mon",
      date: "20",
      tasks: [
        { title: "Review membrane transport", meta: "45m", color: "#22d3ee" },
        { title: "Calculus practice set", meta: "Done", color: "#818cf8", done: true },
      ],
    },
    { day: "Tue", date: "21", tasks: [{ title: "Economics IA outline", meta: "50m", color: "#34d399" }] },
    { day: "Wed", date: "22", tasks: [{ title: "Organic reaction pathways", meta: "40m", color: "#a78bfa" }] },
    { day: "Thu", date: "23", tasks: [{ title: "Market failure mind map", meta: "30m", color: "#38bdf8" }] },
    { day: "Fri", date: "24", tasks: [] },
  ];
  return (
    <WindowFrame label="revisionary.app/plan">
      <div className="bg-[#070c18] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[12px] font-semibold text-white">Weekly planner</p>
            <p className="text-[10px] text-slate-500">Tasks placed by deadline · click to edit</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 text-slate-400">
              ‹
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 text-slate-400">
              ›
            </span>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {days.map((d, index) => (
            <div
              key={d.day}
              className={
                index === 0
                  ? "flex min-h-[200px] flex-col rounded-xl border border-cyan-400/35 bg-cyan-400/[0.06] p-1.5"
                  : "flex min-h-[200px] flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-1.5"
              }
            >
              <div className="flex items-baseline justify-between px-1 pb-1.5">
                <span
                  className={
                    index === 0
                      ? "text-[9px] font-semibold uppercase tracking-wide text-cyan-300"
                      : "text-[9px] font-semibold uppercase tracking-wide text-slate-500"
                  }
                >
                  {d.day}
                </span>
                <span className="text-[10px] tabular-nums text-slate-500">{d.date}</span>
              </div>
              <div className="flex flex-1 flex-col gap-1.5">
                {d.tasks.map((task) => (
                  <div
                    key={task.title}
                    style={{ borderLeftColor: task.color }}
                    className={`rounded-lg border border-l-[3px] border-white/[0.07] bg-white/[0.04] px-1.5 py-1.5 ${task.done ? "opacity-50" : ""}`}
                  >
                    <p
                      className={`text-[10px] font-medium leading-snug ${task.done ? "text-slate-500 line-through" : "text-slate-100"}`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-500">{task.meta}</p>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex h-5 items-center justify-center rounded-lg border border-dashed border-white/10 text-[9px] text-slate-500">
                + Add
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
            <Target className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            Smart recommendations included
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
            <Sparkles className="h-3 w-3 text-indigo-300" aria-hidden="true" />
            AI recommendations when connected
          </span>
        </div>
      </div>
    </WindowFrame>
  );
}

function MindMapPreview() {
  const branches = [
    { label: "Phospholipid bilayer", meta: "Heads out · tails in", color: "#22d3ee", pos: "left-[2%] top-[8%]" },
    { label: "Membrane proteins", meta: "Channel · carrier · receptor", color: "#818cf8", pos: "right-[2%] top-[6%]" },
    { label: "Transport", meta: "Diffusion · osmosis · pumps", color: "#34d399", pos: "left-[1%] bottom-[8%]" },
    { label: "Fluid mosaic model", meta: "Components move laterally", color: "#a78bfa", pos: "right-[2%] bottom-[6%]" },
  ];
  return (
    <WindowFrame label="revisionary.app/learn?tool=mindmap">
      <div className="relative h-[300px] overflow-hidden bg-[#070c18] sm:h-[330px]">
        <div className="absolute inset-0 rev-hero-grid opacity-40" aria-hidden="true" />
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 640 330"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mmLine" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#67e8f9" stopOpacity="0.7" />
              <stop offset="1" stopColor="#818cf8" stopOpacity="0.5" />
            </linearGradient>
          </defs>
          <path d="M320 170 C240 140 200 92 150 66" fill="none" stroke="url(#mmLine)" strokeWidth="1.5" />
          <path d="M320 170 C400 136 440 90 492 60" fill="none" stroke="url(#mmLine)" strokeWidth="1.5" />
          <path d="M320 170 C232 202 190 246 140 270" fill="none" stroke="url(#mmLine)" strokeWidth="1.5" />
          <path d="M320 170 C410 204 448 248 496 276" fill="none" stroke="url(#mmLine)" strokeWidth="1.5" />
        </svg>

        <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-2xl border border-cyan-300/40 bg-[linear-gradient(140deg,rgba(34,211,238,0.22),rgba(99,102,241,0.22))] px-4 py-2.5 text-center shadow-[0_0_40px_-8px_rgba(34,211,238,0.55)]">
          <span className="text-[12px] font-semibold text-white">Cell membrane</span>
          <span className="text-[9px] uppercase tracking-[0.14em] text-cyan-200/80">Core topic</span>
        </div>

        {branches.map((branch) => (
          <div
            key={branch.label}
            className={`absolute z-10 max-w-[42%] rounded-xl border border-white/10 bg-[#0c1428]/95 px-3 py-2 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.9)] sm:max-w-[34%] ${branch.pos}`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: branch.color }} />
              <span className="text-[11px] font-medium leading-tight text-slate-100">{branch.label}</span>
            </div>
            <p className="mt-1 pl-3 text-[9px] leading-snug text-slate-500">{branch.meta}</p>
          </div>
        ))}

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] text-slate-400">
          Editable nodes · saved locally · AI expansion when connected
        </div>
      </div>
    </WindowFrame>
  );
}

function MiniRing({ value }: { value: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dash = (value / 100) * circumference;
  return (
    <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" aria-hidden="true">
      <defs>
        <linearGradient id="progressRingGrad" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#67e8f9" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(148,187,255,0.12)" strokeWidth="7" />
      <circle
        cx="48"
        cy="48"
        r={radius}
        fill="none"
        stroke="url(#progressRingGrad)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference - dash}`}
      />
    </svg>
  );
}

function ProgressPreview() {
  const mastery = [
    { name: "Biology", value: 54, color: "#34d399" },
    { name: "Chemistry", value: 51, color: "#a78bfa" },
    { name: "Economics", value: 55, color: "#22d3ee" },
    { name: "Math AA", value: 64, color: "#818cf8" },
  ];
  return (
    <WindowFrame label="revisionary.app/progress">
      <div className="space-y-4 bg-[#070c18] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <MiniRing value={58} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-semibold leading-none text-white">58%</span>
                <span className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-slate-500">Mastery</span>
              </div>
            </div>
            <div className="space-y-2 sm:hidden">
              <div>
                <p className="text-[10px] text-slate-500">Accuracy</p>
                <p className="font-display text-lg font-semibold leading-none text-white">75%</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Topics tracked</p>
                <p className="font-display text-lg font-semibold leading-none text-white">13</p>
              </div>
            </div>
          </div>
          <div className="hidden grid-cols-3 gap-2 sm:grid">
            {[
              { label: "Accuracy", value: "75%" },
              { label: "This week", value: "4h 20m" },
              { label: "Topics tracked", value: "13" },
            ].map((tile) => (
              <div key={tile.label} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-slate-500">{tile.label}</p>
                <p className="mt-1 font-display text-lg font-semibold leading-none text-white">{tile.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-100">Study time · last 7 days</p>
            <span className="text-[10px] text-slate-500">From completed sessions</span>
          </div>
          <svg viewBox="0 0 320 84" className="mt-2 h-20 w-full" role="img" aria-label="Demo study time trend">
            <defs>
              <linearGradient id="studyArea" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 66 C38 58 58 44 92 50 S148 30 182 38 S248 16 320 22 L320 84 L0 84 Z"
              fill="url(#studyArea)"
            />
            <path
              d="M0 66 C38 58 58 44 92 50 S148 30 182 38 S248 16 320 22"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="space-y-2.5">
          {mastery.map((s) => (
            <div key={s.name}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-2 font-medium text-slate-200">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="tabular-nums text-slate-400">{s.value}%</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${s.value}%`, backgroundColor: s.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </WindowFrame>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Page helpers                                 */
/* -------------------------------------------------------------------------- */

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
        <span className="h-px w-6 bg-cyan-400/60" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-[40px]">
        {title}
      </h2>
      {description ? <p className="mt-4 text-[15px] leading-relaxed text-slate-400 sm:text-[16px]">{description}</p> : null}
    </div>
  );
}

function ShowcaseCaption({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mt-5 flex items-start gap-3 px-1">
      <span className="mt-0.5 font-mono text-[11px] font-semibold tracking-widest text-cyan-400/80">{index}</span>
      <div>
        <h3 className="font-display text-[16px] font-semibold tracking-tight text-white">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-slate-400">{description}</p>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const stats = [
    { value: PRACTICE_QUESTIONS.length, label: "Original IB-style questions", hint: "In the demo library" },
    { value: SUBJECTS.length, label: "IB subjects in the catalogue", hint: "HL, SL and Core" },
    { value: TOPICS.length, label: "Demo topics mapped", hint: "Ready to revise" },
    { value: LEARN_TOOLS.length, label: "Learning tools in one workspace", hint: "No tab switching" },
  ];

  return (
    <div className="dark min-h-screen overflow-x-clip bg-[#050811] text-white">
      {/* ---------------------------------------------------------------- */}
      {/* Horizontal navigation                                            */}
      {/* ---------------------------------------------------------------- */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/[0.08] bg-[#050811]/75 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/"
            className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
            aria-label="Revisionary home"
          >
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-[13.5px] font-medium text-slate-400 transition-colors hover:bg-white/[0.05] hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/dashboard"
              className="rounded-xl px-4 py-2 text-[13.5px] font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
            >
              Sign in
            </Link>
            <Link href="/dashboard" className={buttonStyles({ size: "sm", className: "h-9 px-4" })}>
              Get started
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition-colors hover:bg-white/[0.08] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen ? (
          <div className="rev-glass-dark mx-4 mb-3 rounded-2xl p-3 animate-fade-up md:hidden">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3.5 py-3 text-[15px] font-medium text-slate-200 transition-colors hover:bg-white/[0.06]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className={buttonStyles({ variant: "secondary", className: "w-full" })}
              >
                Sign in
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className={buttonStyles({ variant: "primary", className: "w-full" })}
              >
                Get started
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      {/* ---------------------------------------------------------------- */}
      {/* Hero with animated 3D background                                 */}
      {/* ---------------------------------------------------------------- */}
      <section className="rev-hero-base relative overflow-hidden">
        <div
          className="rev-hero-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_55%_38%,black,transparent_78%)]"
          aria-hidden="true"
        />
        <OrbitalBackground className="opacity-95" />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#04070f] via-[#04070f]/70 to-transparent lg:w-[62%] lg:via-[#04070f]/45"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050811] via-[#050811]/70 to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid min-h-[100svh] w-full max-w-[1440px] grid-cols-1 items-center gap-12 px-5 pb-24 pt-28 sm:px-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-10 lg:pb-28 lg:pt-32">
          <div className="relative z-10 min-w-0 max-w-2xl">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/[0.08] px-3 py-1.5 text-[12px] font-medium text-cyan-200 backdrop-blur-md">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
                </span>
                For IB Diploma Programme students
              </span>
            </Reveal>
            <Reveal delay={70}>
              <h1 className="mt-6 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-white sm:text-[60px] xl:text-[70px]">
                Master the IB.
                <br />
                <span className="rev-text-gradient">Rethink how you revise.</span>
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-slate-300 sm:text-[18px]">
                An intelligent revision workspace built for IB students. Learn difficult concepts, practice IB-style
                questions, organize your study sessions, and understand exactly where you need to improve.
              </p>
            </Reveal>
            <Reveal delay={210}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/dashboard" className={buttonStyles({ size: "lg" })}>
                  Open the workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#product"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-[15px] font-medium text-slate-100 backdrop-blur-md transition-all duration-200 hover:border-cyan-400/40 hover:bg-white/[0.08]"
                >
                  Explore the platform
                </a>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  No account needed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Demo workspace included
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  Data stays on this device
                </span>
              </p>
            </Reveal>
          </div>

                      <Reveal delay={180} className="relative z-10 w-full min-w-0">
            <Tilt max={5} className="relative w-full min-w-0">
              <div
                className="pointer-events-none absolute -inset-8 rounded-[2.5rem] bg-[radial-gradient(closest-side,rgba(34,211,238,0.25),rgba(99,102,241,0.15),transparent)] blur-2xl"
                aria-hidden="true"
              />
              <div className="relative animate-float-slow">
                <HeroPreview />
              </div>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Stats strip                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative z-10 -mt-10 pb-4 sm:-mt-14">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-[#070c19]/95 p-6 backdrop-blur-sm sm:p-7">
                  <p className="font-display text-[38px] font-semibold leading-none tracking-tight text-white sm:text-[44px]">
                    <CountUp value={stat.value} />
                  </p>
                  <p className="mt-3 text-[13.5px] font-medium text-slate-200">{stat.label}</p>
                  <p className="mt-1 text-[12px] text-slate-500">{stat.hint}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Product showcase — bento of real interface previews              */}
      {/* ---------------------------------------------------------------- */}
      <section id="product" className="relative scroll-mt-24 py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-x-0 top-1/3 h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The product"
              title="One workspace. Every part of IB revision."
              description="Stop stitching together notes apps, flashcard tools, question banks and planners. Revisionary connects learning, practice, planning and progress in a single system designed around how the IB works."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
            <Reveal className="min-w-0 lg:col-span-7">
              <div className="group min-w-0">
                <Tilt max={4} className="min-w-0">
                  <LearnPreview />
                </Tilt>
                <ShowcaseCaption
                  index="01"
                  title="AI learning workspace"
                  description="Seven study tools share one subject and topic context, so every explanation, quiz and mind map stays on the same page as your course."
                />
              </div>
            </Reveal>

            <Reveal delay={90} className="min-w-0 lg:col-span-5">
              <div className="group min-w-0">
                <Tilt max={4} className="min-w-0">
                  <PracticePreview />
                </Tilt>
                <ShowcaseCaption
                  index="02"
                  title="IB past-paper practice"
                  description="Search the question library, answer in a calm exam-style workspace, then reveal the mark scheme to check your own work."
                />
              </div>
            </Reveal>

            <Reveal className="min-w-0 lg:col-span-5">
              <div className="group min-w-0">
                <Tilt max={4} className="min-w-0">
                  <ProgressPreview />
                </Tilt>
                <ShowcaseCaption
                  index="03"
                  title="Academic progress analytics"
                  description="Mastery, accuracy and study time come from your own activity. Honest signals show what to revise next."
                />
              </div>
            </Reveal>

            <Reveal delay={90} className="min-w-0 lg:col-span-7">
              <div className="group min-w-0">
                <Tilt max={4} className="min-w-0">
                  <PlanPreview />
                </Tilt>
                <ShowcaseCaption
                  index="04"
                  title="Personalized study planner"
                  description="Place tasks by deadline, view your week at a glance and use local smart suggestions to decide what to study today."
                />
              </div>
            </Reveal>

            <Reveal className="min-w-0 lg:col-span-12">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="min-w-0 lg:col-span-5">
                  <ShowcaseCaption
                    index="05"
                    title="Mind mapping and analogies"
                    description="Turn a heavy topic into a clear visual map you can edit and keep. Use analogies to make abstract ideas click, then test them with a quiz."
                  />
                  <ul className="mt-5 space-y-3">
                    {[
                      "Editable nodes saved to your local workspace.",
                      "AI expansion available when an AI provider is connected.",
                      "Every tool uses the subject and topic you select.",
                      "Quick follow-up prompts help you go deeper.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-300">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0 lg:col-span-7">
                  <Tilt max={4} className="min-w-0">
                    <MindMapPreview />
                  </Tilt>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Features bento                                                   */}
      {/* ---------------------------------------------------------------- */}
      <section id="features" className="relative scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Features"
              title="Built for the way the IB actually works"
              description="Every feature earns its place. No filler dashboards, no invented answers, and no fake progress signals."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {BENTO_FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} delay={index * 60} className={`min-w-0 ${feature.span}`}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a1120]/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_28px_70px_-30px_rgba(34,211,238,0.35)] sm:p-7">
                    <div
                      className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${feature.accent ?? "from-cyan-400/20 to-indigo-500/10"} opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-100`}
                      aria-hidden="true"
                    />
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300 transition-colors duration-300 group-hover:bg-cyan-400/20">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="relative mt-5 font-display text-[19px] font-semibold tracking-tight text-white">
                      {feature.title}
                    </h3>
                    <p className="relative mt-2.5 flex-1 text-[14px] leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                    {feature.points ? (
                      <div className="relative mt-5 grid gap-2 sm:grid-cols-2">
                        {feature.points.map((point) => (
                          <span
                            key={point}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-[12.5px] text-slate-200"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" aria-hidden="true" />
                            {point}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </article>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={120}>
            <div className="mt-6 grid gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:grid-cols-3 sm:p-6">
              {[
                {
                  icon: ShieldCheck,
                  title: "Private by design",
                  text: "Your data is stored on this device. AI keys stay on the server and never reach the browser.",
                },
                {
                  icon: Lock,
                  title: "Honest AI states",
                  text: "If no AI provider is connected, each tool shows a clear setup state and never invents an answer.",
                },
                {
                  icon: HeartPulse,
                  title: "Sustainable revision",
                  text: "Optional, private check-ins on workload and readiness. Not therapy, not medical advice, never required.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-semibold text-slate-100">{item.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* How it works                                                     */}
      {/* ---------------------------------------------------------------- */}
      <section id="how-it-works" className="relative scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.08),transparent_65%)]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-7">
              <SectionHeading
                eyebrow="How it works"
                title="From first lesson to final paper"
                description="A simple loop that keeps your revision honest: understand it, organise it, practise it, then let your own results guide what comes next."
              />
            </Reveal>
            <Reveal delay={100} className="lg:col-span-5">
              <div className="flex flex-wrap gap-2 lg:justify-end">
                {["Understand", "Organise", "Practise", "Track"].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[12.5px] font-medium text-slate-300"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="relative mt-14">
            <div
              className="pointer-events-none absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent lg:block"
              aria-hidden="true"
            />
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 90}>
                    <div className="group relative">
                      <div className="flex items-center gap-4">
                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-[#071120] text-cyan-300 shadow-[0_0_30px_-10px_rgba(34,211,238,0.6)] transition-transform duration-300 group-hover:-translate-y-1">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-[12px] font-semibold tracking-[0.2em] text-cyan-400/70">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-[18px] font-semibold tracking-tight text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-slate-400">{step.description}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Subjects                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section id="subjects" className="relative scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <Reveal className="lg:col-span-7">
              <SectionHeading
                eyebrow="Subjects"
                title="Your IB combination, not a fixed template"
                description="The demo catalogue spans all six subject groups and the Core. Choose HL, SL and Core subjects in Settings and the workspace adapts to your combination."
              />
            </Reveal>
            <Reveal delay={100} className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <Badge variant="accent">{SUBJECTS.length} subjects in the demo catalogue</Badge>
                <Link href="/settings#subjects" className={buttonStyles({ variant: "secondary", size: "sm" })}>
                  Choose your subjects
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SUBJECT_GROUPS.map((group, index) => {
              const groupSubjects = SUBJECTS.filter((s) => s.groupNumber === group.number);
              return (
                <Reveal key={group.number} delay={(index % 3) * 70}>
                  <div className="group h-full rounded-2xl border border-white/[0.08] bg-[#0a1120]/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/25 hover:bg-[#0c1528]/90">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-400/80">
                          {group.number === 0 ? "Core" : `Group ${group.number}`}
                        </p>
                        <h3 className="mt-1.5 font-display text-[17px] font-semibold tracking-tight text-white">
                          {group.name}
                        </h3>
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400">
                        {groupSubjects.length}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {groupSubjects.map((subject) => (
                        <span
                          key={subject.id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[12px] text-slate-200 transition-colors group-hover:border-white/10"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subject.color }}
                            aria-hidden="true"
                          />
                          {subject.shortName}
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 text-[12px] leading-relaxed text-slate-500">{group.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Final call to action                                             */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative border-t border-white/[0.06] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-[radial-gradient(120%_140%_at_0%_0%,rgba(34,211,238,0.22),transparent_46%),radial-gradient(120%_140%_at_100%_100%,rgba(99,102,241,0.3),transparent_52%),#070d1c] p-8 sm:p-12 lg:p-14">
              <div className="rev-hero-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden="true" />
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-cyan-300/15 animate-pulse-glow"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full border border-indigo-300/15"
                aria-hidden="true"
              />
              <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">Start now</p>
                  <h2 className="mt-3 max-w-2xl font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-white sm:text-[44px]">
                    Your next revision session starts here.
                  </h2>
                  <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-300">
                    Open the demo workspace and try every part of Revisionary with sample IB subjects, a realistic plan
                    and original practice questions. No account or payment needed.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                  <Link href="/dashboard" className={buttonStyles({ size: "lg", className: "w-full sm:w-auto lg:w-full" })}>
                    Open the dashboard
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/learn"
                    className={buttonStyles({ variant: "secondary", size: "lg", className: "w-full border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.08] sm:w-auto lg:w-full" })}
                  >
                    Explore Learn
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <p className="text-center text-[12px] text-slate-500 lg:text-left">
                    Demo content is original and not official IB material.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Footer                                                           */}
      {/* ---------------------------------------------------------------- */}
      <footer className="border-t border-white/[0.06] py-12">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Logo />
              <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-slate-400">
                An intelligent revision workspace for IB Diploma Programme students. Learn difficult concepts, practise
                with confidence, plan realistically and see exactly where to improve.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11.5px] text-slate-400">
                  Dark-first design
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11.5px] text-slate-400">
                  Local-first data
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11.5px] text-slate-400">
                  Server-side AI
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 text-[13.5px] sm:grid-cols-3 lg:col-span-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
                <ul className="mt-3.5 space-y-2.5">
                  {[
                    { href: "/dashboard", label: "Dashboard" },
                    { href: "/learn", label: "Learn" },
                    { href: "/practice", label: "Practice" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-slate-300 transition-colors hover:text-cyan-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Plan and track</p>
                <ul className="mt-3.5 space-y-2.5">
                  {[
                    { href: "/plan", label: "Study Planner" },
                    { href: "/progress", label: "Progress" },
                    { href: "/settings", label: "Settings" },
                  ].map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-slate-300 transition-colors hover:text-cyan-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Note</p>
                <p className="mt-3.5 text-[12.5px] leading-relaxed text-slate-500">
                  Demo content is original and is not official IB material. Revisionary is not affiliated with the
                  International Baccalaureate Organization.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-[12px] text-slate-500">
            <span>© {new Date().getFullYear()} Revisionary</span>
            <span className="inline-flex items-center gap-2">
              <kbd className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-sans text-[10px] text-slate-400">
                Ctrl K
              </kbd>
              Search the workspace from anywhere
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
