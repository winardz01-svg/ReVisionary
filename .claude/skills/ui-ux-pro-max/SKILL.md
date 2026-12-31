---
name: ui-ux-pro-max
description: UI/UX design intelligence for web, mobile, and desktop. Use when designing, building, reviewing, or fixing interfaces, including pages, components, design systems, accessibility, interaction, responsive layout, typography, color, charts, and stack-specific UI implementation. Searchable local data: 80 styles, 194 product palettes and reasoning profiles, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 chart types, and 23 stacks.
---

# UI/UX Pro Max — Design Intelligence

Source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (MIT).
Installed for Revisionary by copying the skill data, scripts and templates into `.claude/skills/ui-ux-pro-max/`.

## How to use

The full workflow, query contract, output formats and pre-delivery checklist live in:

- `templates/base/skill-content.md` — the complete skill guide.
- `templates/base/quick-reference.md` — condensed checklist.

The search CLI needs Python 3 (standard library only):

```bash
python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <domain>
python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system -p "Revisionary"
python .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack nextjs
```

If Python is not available on this machine (it is not on the current Windows setup),
do not install it. Read the CSV data in `data/` directly and apply the method
manually:

| File | Contents |
| --- | --- |
| `data/products.csv` | Product-type recommendations and reasoning |
| `data/styles.csv` | UI styles, effects, anti-patterns |
| `data/colors.csv` | Palettes by product type |
| `data/typography.csv` | Font pairings |
| `data/ux-guidelines.csv` | UX rules and anti-patterns |
| `data/landing.csv` | Landing page patterns |
| `data/charts.csv` | Chart selection |
| `data/ui-reasoning.csv` | Reasoning rules |
| `data/stacks/nextjs.csv`, `react.csv`, `html-tailwind.csv`, `threejs.csv` | Stack guidance |

## Revisionary guardrails

- Revisionary's `DESIGN.md` and `PRODUCT.md` are the source of truth. UI/UX Pro Max
  is design intelligence, not a replacement for product judgement.
- Do not copy a generated design system over `DESIGN.md`.
- Check every recommendation against IB student needs and the existing tokens.
- Phosphor icons are recommended by the skill; Revisionary already uses
  `lucide-react`, so keep Lucide for consistency.
