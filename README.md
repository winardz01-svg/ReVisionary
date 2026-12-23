# Revisionary

**Your entire IB revision system. One workspace.**

Revisionary is a revision and learning workspace for IB Diploma Programme students. It brings an AI learning
workspace, IB-style question practice, a study planner, progress analytics and an optional study reflection together
in one product.

The interface uses a dark-first premium design system (midnight navy, electric cyan, restrained indigo), an animated
3D orbital background on the landing hero, multi-column bento layouts, scroll reveals and a working light theme for
the workspace. All features are real and persist locally; AI features show clear setup states until a provider key is
configured.

## Tech stack

- Next.js (App Router) with React and TypeScript
- Tailwind CSS v4
- Lucide icons
- Three.js — lazy-loaded, pointer-events-none animated 3D hero background (pauses off-screen, respects reduced motion, falls back to CSS if WebGL is unavailable)
- CSS motion utilities: scroll reveals, subtle card tilt, count-up statistics, hover and sheen effects
- LocalStorage for local demo persistence
- Server-side API routes prepared for OpenRouter (no AI keys in client code)

## Design system

- **Theme:** dark by default (`.dark` on `<html>`), with a cool porcelain light theme available in Settings → Appearance.
- **Tokens:** defined in `app/globals.css` (`background`, `surface`, `surface-2`, `surface-3`, `foreground`, `muted`, `border`, `accent`, `iris`, `ring`).
- **Surfaces:** `.rev-card`, `.rev-glass`, `.rev-window`, `.rev-ambient`, `.rev-grid-bg`, `.rev-shadow*`.
- **Motion components:** `components/visuals/` — `orbital-background.tsx` (Three.js scene), `ambient.tsx` (workspace CSS ambient), `reveal.tsx`, `tilt.tsx`, `count-up.tsx`.
- **Brand:** `components/ui/logo.tsx` (orbital mark and wordmark).
- **Landing page:** always rendered dark with a horizontal navbar, split hero, stats strip, five product previews, feature bento, how-it-works steps and subject group grid.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. No account is needed. The demo workspace loads with realistic demo data and stores your
changes in the browser.

Other scripts:

```bash
npm run typecheck   # TypeScript check
npm run build       # Production build
npm run start       # Run the production build
```

## Environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | No | Server-side key for OpenRouter. When empty, every AI tool shows a clear setup state and never fakes a response. |
| `OPENROUTER_MODEL` | No | Model name passed to OpenRouter. Defaults to `openrouter/auto`. |
| `NEXT_PUBLIC_SITE_URL` | No | Optional site URL sent as the OpenRouter referer header. |

After adding a key, restart the dev server. The AI routes are:

- `GET /api/ai/status` — reports whether a provider is configured and which model is used
- `POST /api/ai/chat` — AI tutor chat
- `POST /api/ai/task` — summarizer, quiz, analogy, mind map, diagnosis, council and examiner feedback

Keys are read only on the server (`lib/ai/provider.ts`). The browser only calls the local API routes.

## Routes

| Route | Description |
| --- | --- |
| `/` | Marketing landing page with product interface previews |
| `/dashboard` | Academic command centre: welcome, today, continue learning, progress, quick actions |
| `/learn` | AI learning workspace: tutor, summarizer, quiz generator, analogies, mind maps, gap diagnosis, council view |
| `/practice` | Question library with filters, saved questions and practice history |
| `/practice/[id]` | Question workspace: answer, mark scheme, self-assessment, AI examiner panel |
| `/plan` | Study planner: today, week and all tasks, task dialog, recommendations |
| `/progress` | Progress analytics: mastery, accuracy, study time, session history, reflection |
| `/settings` | Profile, IB subjects and levels, preferences, appearance, notifications, AI status, data |

Query parameters used for deep links: `/learn?tool=...&subject=...&topic=...&conversation=...&map=...&quiz=...`,
`/practice?view=library|saved|history&subject=...`, `/plan?new=1`.

## Project structure

```
app/                    App Router routes, layouts, API routes, global styles
  (app)/                Authenticated-style workspace shell pages
  api/ai/               Secure server-side AI routes
components/
  ui/                   Reusable primitives (button, card, badge, modal, form, toast, ...)
  layout/               App shell, sidebar, topbar, command search, providers
  landing/              Landing page and interface previews
  dashboard/            Dashboard view
  learning/             Learn workspace and seven learning tools
  practice/             Question library and question workspace
  planning/             Planner and task dialog
  progress/             Analytics view, charts, reflection
  settings/             Settings view
lib/
  ai/                   AI types, server provider adapter, prompts, normalisers, client helpers
  data/                 Subjects, topics, demo questions, curated analogies, demo seed data
  analytics.ts          Derived progress and planning metrics
  store.tsx             Local app state + LocalStorage persistence
types/                  Shared domain types
```

## What works now

- Persistent sidebar (collapsible on desktop, drawer on mobile), top bar, search command menu (Ctrl/Cmd + K),
  notifications, profile menu and light/dark theme.
- Dashboard with greeting, today's overview, deadlines, continue learning, progress snapshot and quick actions.
- Planner: create, edit, complete, delete tasks; today view; weekly view; subject and status filters.
- Practice: filterable library, saved questions, practice history, answer editing with autosave on blur,
  mark-scheme reveal, point-by-point self-assessment, self-assessed accuracy and weak areas.
- Learn: quiz from the demo question bank with auto-marked multiple choice and self-marked short answers;
  mind map editing, saving and deleting with demo maps; local rule-based knowledge gap diagnosis; curated analogies;
  summarizer notes editing, file (.txt/.md) loading and saved materials.
- Progress: mastery rings and bars, topic-level table, practice accuracy, 14-day study chart, session history.
- Reflection: optional check-in saved locally with encouraging, non-clinical guidance.
- Settings: profile, subject selection with HL/SL/Core, study preferences, theme, notifications, export/import/reset data.
- Everything persists in LocalStorage under the key `revisionary:v1`.

## UI scaffolds that need an AI provider

These have complete interfaces and server routes, but show a setup state until `OPENROUTER_API_KEY` is set:

- AI tutor replies
- AI summarizer generation
- AI quiz generation
- AI analogies
- AI mind map generation
- AI knowledge gap diagnosis (the local analysis works without AI)
- Council view responses
- AI examiner feedback on practice answers

## Content and limitations

- The practice questions, mark schemes, model answers and curated analogies are original Revisionary demo content
  written in an IB-inspired style. They are **not** official IB past papers or mark schemes.
- IB subject and topic names are used for structure. Topic lists are a demo subset, not the full syllabus.
- Demo data (profile, tasks, sessions, mastery, attempts, notifications) is sample data, clearly treated as demo.
- Reflection is optional and non-clinical. Revisionary is not a mental-health service.
- Data is stored only in this browser. There is no account system, sync or backend database yet.
