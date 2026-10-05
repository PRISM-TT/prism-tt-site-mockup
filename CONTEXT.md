# CONTEXT.md — Triad Tactics: AI Game Arena

Handoff document for developers and AI coding agents joining this project.
**The repository is the source of truth.** This file summarizes it; if this file
and the code disagree, trust the code.

## 1. What this is

Official event website for **Triad Tactics: AI Game Arena** (TechTatva 2026 ·
Chroma), organized by **Chroma, the Computing & AI Student Club**. A three-round
AI competition: teams build ML models / fine-tuned LLMs that compete
model-vs-model under a standardized evaluation harness.

Project rules: `AGENTS.md` (read before touching anything).
Event facts: `docs/EVENT-SPEC.md` + `docs/TechTatva_AI_Game_Arena_Rulebook.pdf`.
Visual language: `docs/design/Chroma-DESIGN-SPEC.md` + `docs/references/`.

## 2. Tech stack (actual)

- Next.js 16.3.5 (App Router) + React 19 + TypeScript (strict) + Bun 1.4.2
- Styling: global CSS + CSS Modules. **No Tailwind, no UI kit.**
- `motion` (^13.4.0) is in `package.json` but **currently unused** — installed
  for a planned scroll-linked countdown that was never implemented.
- Backend (planned, does not exist yet): separate Express + TypeScript + Bun
  service. **No Next.js API routes** — never add backend logic to the frontend.
- Package manager: Bun. `packageManager: bun@1.4.2`.

## 3. Project structure

```
app/
  layout.tsx        Root layout: Geist/Geist_Mono via next/font, dark chrome,
                    renders children directly (no shared nav/shell by design)
  page.tsx          Homepage — Server Component, zero client JS
  page.module.css   All homepage styles
  globals.css       Chroma tokens, @font-face faces, utilities, selection/focus
  favicon.ico
components/
  countdown/        EMPTY directory — leftover scaffolding, no code. See §9.
public/
  fonts/            HealTheWebA-Regular.otf, HealTheWebB-Regular.otf (authorized)
  *.svg             Default Next.js scaffold icons (unused)
docs/
  EVENT-SPEC.md                          Structured event spec (FACT/INFERRED/UNKNOWN tagged)
  TechTatva_AI_Game_Arena_Rulebook.pdf   Authoritative rulebook
  design/Chroma-DESIGN-SPEC.md            Visual spec, verified vs live site
  references/                            2 Chroma homepage screenshots (reference only)
.agents/skills/     Vendored agent skills (frontend-design, vercel-react-best-practices)
next.config.ts      Minimal — only disables the dev indicator overlay
```

## 4. Color system (actual, verified in `app/globals.css`)

| Token | Value | Role |
|---|---|---|
| `--prism-bg` | `#000` | Page background |
| `--prism-surface` | `#0a0a0a` | Cards/panels (unused today) |
| `--prism-text` | `#fafafa` | Primary text |
| `--prism-text-muted` | `#888` | Labels, numerals, notes |
| `--prism-border` | `#ffffff26` | Thin rules/dividers |
| `--prism-accent` | `#ff0080` | Primary accent: title line 2, hovers, selection, focus |
| `--prism-secondary` | `#1a1a1a` | Secondary surfaces (unused today) |
| `--prism-destructive` | `#ff3b30` | Reserved error state; do not repurpose |
| `--prism-radius` | `0` | Square corners are a token, not an accident |

**No cyan.** A `--prism-accent-secondary: #00ffff` was added once, then fully
reverted. Note: the upstream Chroma spec documents a `--domain-ai: #0ff` domain
accent — that is upstream Chroma vocabulary, **not** approved for this site.
Dark-only; `color-scheme: dark`.

## 5. Typography (actual)

- Display: **Heal the Web** (`.text-display`, −0.01em) and **Heal the Web B**
  (`.text-display-b`, +0.02em), loaded via `@font-face` in `globals.css` from
  `public/fonts/`. Single Regular weight each — emphasis via size/color/spacing,
  never weight. Never substitute another display font.
- Body: Geist (`--font-geist-sans`); mono accents: Geist Mono
  (`--font-geist-mono`). Both via `next/font` in `layout.tsx`.
- Homepage title: `TRIAD TACTICS` white / `AI GAME ARENA` pink, Heal the Web,
  `clamp(2.75rem, 7vw, 5rem)`.

## 6. Homepage (current, `app/page.tsx` — Server Component)

1. **Hero**: eyebrow (`Chroma · TECHTATVA 2026 · CHROMA`), title, one-paragraph
   lede, metadata strip (`Rounds: Bluff · Uno · Chess` / `Team size: 1–5` /
   `Window: 24 HOURS` / `Status: EVENT TIME TBA`) between top/bottom horizontal
   rules, no vertical dividers.
2. **Three rounds**: 3-column band with giant muted numerals (01/02/03), names,
   outlined model-class badges (`ML MODELS ONLY` ×2, `APPROVED LLM ONLY`),
   one-line descriptions. Round-name → pink on hover.
3. **Competition format**: asymmetric label + 5 fact rows (team size, time
   window, submissions, evaluation, scoring with 25/25/50 labeled proposed).
4. **Footer**: entry links (Rounds, Format, Registration · TBA) + note that
   start time, window, and timezone are unconfirmed.
- Full-width, single viewport-ish flow; no cards, no shadows, no decoration.
- Mobile (≤900px/≤640px): rounds stack with horizontal rules; meta strip stacks
  with horizontal separators; format goes single-column. No horizontal overflow.

## 7. Event facts (confirmed; source: rulebook via `EVENT-SPEC.md`)

- 3 rounds in order: **Bluff** (ML only, no LLMs) → **UNO** (ML only, no LLMs)
  → **Chess** (organizer-approved fine-tuned LLM only; engines/search/rule-based
  selection banned; tournament-style ranking).
- Team size **1–5**; one team spans all three rounds; **one submission per game**.
- Dockerfile + official evaluation harness required; organizer-defined I/O
  format; live testing system during the event; only the final valid in-window
  submission scores.
- Scoring: weighted aggregate; **25/25/50 weighting is PROPOSED ONLY** — never
  present as final.
- 12 disqualification conditions in `EVENT-SPEC.md` §10 — summarize, never invent.

## 8. Known unknowns (do not invent; show TBA/placeholder)

Exact start time, timezone, venue/format, registration deadlines, submission
URL/channel, Chess approved-model list, Chess time control/tournament details,
final scoring confirmation, prizes, contacts, eligibility beyond team size, auth
method, team-flow details, leaderboard scope/columns, full REST API contract.
Full checklist: `EVENT-SPEC.md` §15.

## 9. Rejected / removed design directions (do NOT reintroduce)

Split-screen homepage · interactive dot field · gradients · atmospheric glows ·
geometric background patterns · construction lines · cyan secondary accent ·
fullscreen countdown · scroll-linked countdown · compact hero countdown. Motion
exists in `package.json` solely as residue of the unbuilt countdown plan.
Note (2026-10-03): the giant outlined "03" hero figure was deliberately
reintroduced as a typographic anchor after the empty-hero review — it is an
intentional exception to the earlier giant-03 rejection, not slop. The
interactive dot field and split-screen bans still stand.

## 10. Routes

- Implemented: `/` only (plus framework `/_not-found`).
- Proposed (NOT implemented): `/games`, `/games/[game]`, `/rules`, `/login`,
  `/register`, `/team`, `/submit`, `/leaderboard`. See `EVENT-SPEC.md` §14.

## 11. Development commands

```bash
bun install          # install
bun run dev          # dev server (Turbopack; port 3000)
bunx tsc --noEmit    # typecheck — run before/after every code change
bun run build        # production build — must pass
bun run start        # serve production build (use a custom --port to probe)
```

Known dev-only noise: the ColorZilla browser extension injects
`cz-shortcut-listen` into `<body>`, causing a React hydration-mismatch warning.
Not a code bug — ignore or disable the extension.

## 12. Rules for AI coding agents

- Inspect current code before editing; repo beats memory and old docs.
- `AGENTS.md` is binding: no invented dates/prices/URLs/names/rules; TBA or TODO.
- Keep changes focused; no unrelated cleanup, no broad formatting changes.
- Never modify `AGENTS.md`, `EVENT-SPEC.md`, `Chroma-DESIGN-SPEC.md`, or the
  rulebook PDF during feature work.
- Preserve tokens, fonts, and settled visual decisions; check §9 before adding
  any effect, color, or animation.
- Prefer Server Components; `"use client"` only for real interactivity, kept
  small. No Next.js API routes.
- Verify every change: `bunx tsc --noEmit` + `bun run build`; check desktop and
  mobile widths for visual changes.

## 13. Collaboration

- Check `git status` / recent log before large changes; keep changes scoped to
  avoid colliding with parallel work.
- Commit only when asked; never push. (GitHub SSH for this machine is currently
  unauthenticated — pushes are done manually by the owner.)
- Stale `*.Zone.Identifier` files from a Windows transfer keep reappearing —
  they are gitignored; never stage them.

## 14. Current status (per repository)

- **Completed**: Chroma token/foundation, Heal the Web wiring, homepage
  composition + copy, specs (`EVENT-SPEC.md`, `Chroma-DESIGN-SPEC.md`), README.
- **In progress (uncommitted)**: metadata-row divider removal
  (`app/page.module.css`), Motion dependency (`package.json`, `bun.lock`).
- **Planned**: games pages → rules → leaderboard UI → backend/API contract →
  auth → teams → submissions → live leaderboard → polish.
- **Not started**: no backend, no auth, no countdown, no routes beyond `/`.
