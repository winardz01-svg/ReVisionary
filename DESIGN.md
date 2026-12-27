---
name: Revisionary
description: An intelligent IB revision workspace. Midnight ground, cyan ink, orbital depth.
colors:
  background: "#050811"
  surface: "#0a1120"
  surface-2: "#101a2f"
  surface-3: "#162340"
  foreground: "#eef3ff"
  muted: "#8d99b8"
  border: "#1a2640"
  border-strong: "#2c3e63"
  primary: "#22d3ee"
  primary-hover: "#67e8f9"
  primary-soft: "#0b2b3d"
  primary-foreground: "#03131c"
  iris: "#8b8ff8"
  iris-soft: "#1a1e45"
  light-background: "#f3f6fb"
  light-surface: "#ffffff"
  light-foreground: "#0a1222"
  light-muted: "#55617a"
typography:
  display:
    fontFamily: "Space Grotesk, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 5vw, 4.375rem)"
    fontWeight: 600
    lineHeight: "1.02"
    letterSpacing: "-0.035em"
  heading-page:
    fontFamily: "Space Grotesk, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: "1.08"
    letterSpacing: "-0.02em"
  heading-section:
    fontFamily: "Space Grotesk, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: "1.25"
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: "1.6"
  supporting:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.55"
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: "1.2"
    letterSpacing: "0.12em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  window: "20px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "32px"
  section: "80px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "40px"
---

# Design System: Revisionary

## Overview
**Creative North Star: "The Orbital Study"**

Revisionary is a serious academic instrument with a calm, dark surface. The midnight ground lets long study sessions rest the eyes. Cyan is the single luminous ink: it marks the active route, the primary action and the live status. Indigo appears only as a quiet secondary accent, never as a gradient wash.

The public landing page is the one place where the product opens up. A Three.js orbital field, docked behind and around the product window, gives depth and motion without touching readability. Inside the workspace the background recedes to one soft light wash. Content, not decoration, leads.

No gradient text. No spotlight clouds behind headings. No glow shadows. No numbered section labels. No icon tile floating above every heading. Every accent has a role.

**Key Characteristics:**
- Midnight navy and near-black grounds with a clear four-step surface hierarchy.
- Cyan as action and state color; indigo only for secondary data series.
- Space Grotesk display type, Inter for reading and interface copy.
- Neutral, offset elevation shadows. Color never glows.
- Motion that moves content in place without hiding it at rest.
- One place for 3D (the landing hero); restrained CSS ambience in the workspace.

## Colors
A deep, cool dark palette with a single electric accent and a restrained secondary.

### Primary
- **Signal Cyan** (`#22d3ee`): primary buttons, active nav state, links, focus rings, progress fills. Hover `#67e8f9`. Soft tint `#0b2b3d` for active surfaces. Text on cyan is `#03131c`.
- **Quiet Iris** (`#8b8ff8`): secondary chart series and the second color in the orbital scene only.

### Neutral
- **Midnight Ground** (`#050811`): page background in the dark theme.
- **Deep Surface** (`#0a1120`): cards and panels. Raised steps `#101a2f` and `#162340`.
- **Crisp Ink** (`#eef3ff`): primary text. **Muted Ink** (`#8d99b8`): secondary text and metadata.
- **Hairline** (`#1a2640`) and **Strong Hairline** (`#2c3e63`): borders and dividers.

### Light Theme
A cool porcelain alternative: ground `#f3f6fb`, surface `#ffffff`, ink `#0a1222`, muted `#55617a`, primary `#0891b2`.

### Named Rules
**The One Ink Rule.** Cyan carries action and state. If two things on a screen are cyan and only one is clickable or active, the other one is wrong.

**The No Glow Rule.** Depth comes from neutral, offset shadows and surface steps. Colored zero-offset glows are not used on buttons, cards, dots or links.

## Typography
**Display / Body / Label Fonts:** Space Grotesk for display and headings; Inter for body, interface copy and labels. Both are self-hosted through `next/font`.

### Hierarchy
- **Display** (Space Grotesk 600, 44–70px, line-height 1.02, tracking -0.035em): landing hero only. One accent line in solid cyan.
- **Page Heading** (Space Grotesk 600, 28–32px, line-height 1.08, tracking -0.02em): workspace page titles.
- **Section Heading** (Space Grotesk 600, 18–19px): section and card-group titles.
- **Body** (Inter 400, 14–15px, line-height 1.6, max ~65ch): explanatory copy.
- **Supporting** (Inter 400, 12–13px): hints, metadata, timestamps. Never below 12px for body copy.
- **Label** (Inter 600, 11px, uppercase, tracking 0.12em): panel labels. 11px is the floor for functional text.

## Layout
- Public landing: max width 1440px, 20px gutters on mobile, 32px on desktop. Split hero (copy left, product window right) then bento showcases, feature grid, steps, subjects and footer.
- Workspace: collapsible 260px sidebar (76px collapsed) plus a 64px sticky top bar. Content inside a 1440px max-width column.
- Learn uses a three-rail split: tool rail (232px), workspace (fluid), context rail (288px on xl).
- Practice uses a question list plus a split question/answer/mark-scheme workspace.
- Spacing rhythm: 4, 8, 12, 20, 32px. Sections use 80–112px vertical padding on the landing page.
- Breakpoints follow Tailwind defaults: sm 640px, md 768px, lg 1024px, xl 1280px.

## Elevation & Depth
Layered dark surfaces with neutral, offset shadows. The active nav item is a tinted surface with a hairline ring, not a glow.

**Shadow Vocabulary:**
- Card (`rev-card`): `inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 44px -26px rgba(0,0,0,0.8)`.
- Window (`rev-window`): `inset 0 1px 0 rgba(255,255,255,0.06), 0 32px 70px -34px rgba(0,0,0,0.9), 0 10px 24px -16px rgba(0,0,0,0.7)`.
- Large (`rev-shadow-lg`): modal and dropdown layers.

**The Calm Workspace Rule.** Only the landing hero carries a 3D canvas and scroll-driven reveals. Workspace pages use one soft wash and fade-up page transitions.

## Shapes
- Cards and panels: 16px radius. Product preview windows: 20px radius. Modals: 16px.
- Buttons and inputs: 12px radius. Small buttons: 8px. Pills and badges: fully rounded.
- Borders are 1px hairlines. No heavy strokes, no clipped corners, no glassmorphism outside the top bar, sidebar and mobile drawer.

## Components
**Buttons**
- Primary: Signal Cyan fill, dark ink, semibold, slight sheen on hover, 12px radius. Hover darkens toward `#67e8f9`? No: hover uses `--accent-hover` (lighter cyan) and raises shadow softly. Focus shows a 2px cyan ring with offset.
- Secondary: surface fill with strong hairline border, transparent blur, hover border tint.
- Ghost: muted text, surface-2 hover. Soft: cyan-soft fill with cyan border. Danger: rose fill.
- Sizes: sm 32px, md 40px, lg 48px, icon 36px.

**Cards**
- `rev-card`: deep surface with subtle top highlight, 16px radius, 20px padding. Header with title and description on the left, an action link on the right. Never nest a bordered card inside a bordered card in the workspace.

**Inputs and Selects**
- Surface-2 fill, hairline border, 12px radius, muted placeholder, cyan focus ring. Checkboxes use cyan fill without glow.

**Navigation**
- Public top bar: fixed, transparent at the top, midnight blur with hairline border on scroll. Revisionary mark left, section links center, Sign in and Get started right. Mobile uses a glass drawer.
- Workspace sidebar: brand, grouped labels (11px uppercase), icon links with rounded tinted active state and a 3px cyan indicator bar. Collapsible; tooltips when collapsed. Footer holds the daily goal card and profile.
- Top bar: section label, page title, search trigger (Ctrl K), theme toggle, notifications and profile menu.

**Product Windows (landing previews)**
- Framed like a browser window: 20px radius, neutral window dots, a lock pill with the route, then a faithful miniature of the real workspace UI. Previews show real component layout and honest states (for example "AI not connected"), never fabricated results.

**Orbital Field**
- Three.js scene in `components/visuals/orbital-background.tsx`: wireframe core, three tilted orbital rings with satellites, connected node constellation, dust and floating polyhedra. Neutral window frame; cyan and iris points. Pointer parallax on fine pointers, one static frame under reduced motion, lower DPR and fewer particles on mobile, paused off-screen.

## Do's and Don'ts
### Do:
- **Do** use `--accent` (#22d3ee) for the primary action, active state and focus ring.
- **Do** use neutral offset shadows and surface steps for depth.
- **Do** keep body copy at 14–15px and functional labels at 11px or above.
- **Do** keep landing motion in transforms so content is visible at rest; reveals use CSS `animation-timeline: view()`.
- **Do** show honest AI states and never invent questions, marks or feedback.
- **Do** keep the workspace background to one soft wash; reserve the 3D scene for the landing hero.

### Don't:
- **Don't** use gradient text (`background-clip: text`).
- **Don't** add zero-offset colored glow shadows to buttons, dots, bars or cards.
- **Don't** place numbered index labels beside section headings or icons in 44px tiles above every heading.
- **Don't** use cyan-to-indigo gradient washes behind sections or copy.
- **Don't** put decorative or grain grid patterns behind the workspace.
- **Don't** shorten spacing so much that cards clip text or wrap labels in the preview windows.
- **Don't** fabricate testimonials, user counts, official IB material or AI answers.
