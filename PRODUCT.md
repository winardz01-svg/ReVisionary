# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

International Baccalaureate Diploma Programme students, including DP1 and DP2 students. They revise at home or in school, often under exam pressure and across several HL, SL and Core subjects.

## Product Purpose

Revisionary is an intelligent academic revision environment. It combines AI-powered learning, IB-style question practice, past-paper preparation, mind mapping, personalized study planning, and academic progress analytics in one workspace.

Success means a student can understand a difficult concept, practise examination questions, identify a knowledge gap, organize revision, and see their own academic progress without switching between tools.

## Positioning

One revision workspace built around the IB subject and topic. Every learning tool, question and planner task shares the same subject context, and progress signals come from the student's own activity. When no AI provider is connected, each tool shows an honest setup state instead of an invented answer.

## Operating Context

- Students select HL, SL and Core subjects; the workspace adapts to that combination.
- AI features call server-side routes. Provider keys stay on the server and never reach the browser.
- Workspace data (profile, tasks, sessions, notes, maps, answers) is stored locally in the browser.
- Demo content is original and is not official IB material. Revisionary is not affiliated with the International Baccalaureate Organization.
- No account is required to open the demo workspace.

## Capabilities and Constraints

- Routes: `/` (public landing), `/dashboard`, `/learn`, `/practice`, `/practice/[id]`, `/plan`, `/progress`, `/settings`.
- Learn tools: AI Tutor, Summarizer, Quiz Generator, Analogies, Mind Maps, Gap Diagnosis, Council View.
- Practice: searchable question library, filters, answer workspace, mark-scheme self-marking and formative AI examiner feedback when connected.
- Planner: tasks by subject and deadline, sessions, weekly view, local smart suggestions.
- Progress: mastery, accuracy, study time, reflection check-ins.
- Settings: profile, subject selection, theme, notifications, local data controls.
- Constraints: preserve existing routes, AI integrations, localStorage data shapes and working components. Do not fabricate AI responses, examination results, testimonials, user counts or performance claims.

## Brand Commitments

- Name: Revisionary.
- Preferred visual direction: premium futuristic, midnight navy, near-black, charcoal, electric blue, cyan accents, restrained indigo and violet, crisp white typography, muted secondary text.
- Tone: academic but not boring, technologically advanced, calm and distraction-free while studying.

## Evidence on Hand

- Original demo practice questions in `lib/data/questions.ts`.
- IB subject, group and topic catalogue in `lib/data/subjects.ts`.
- Demo workspace seed data in `lib/data/demo.ts`.
- 3D orbital background in `components/visuals/orbital-background.tsx`.
- No user testimonials, user counts or official IB material exist. Do not create them.

## Product Principles

- One workspace, one context: learning, practice, planning and progress share the student's subject and topic.
- Honest signals: show real states and real data, never invented answers or progress.
- Calm focus during study: the workspace background stays restrained; the 3D world belongs to the public landing page.
- Every feature earns its place: no filler panels, no decorative noise.
- Student control: data stays local, AI is optional, and every action can be undone or changed.

## Accessibility & Inclusion

- Responsive layout for desktop, laptop, tablet and mobile.
- Keyboard focus states, semantic landmarks and reduced-motion support (3D scene and motion pause or disable).
- Body text and contrast must meet WCAG AA ranges.
