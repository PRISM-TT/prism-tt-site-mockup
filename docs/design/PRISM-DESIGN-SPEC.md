# Chroma Design Spec — Reverse-Engineered from References + Verified Against Live Site

> Sources of truth:
> 1. `docs/references/` screenshots of existing Chroma website.
> 2. Live site `https://www.theprism.fyi/` — HTML + CSS inspected 2026-09-16 (`/` and `/blog`).
> > Scope: Triad Tactics event site must extend this language, not redesign it.
> > Method: Every bullet is tagged:
> - `VERIFIED` = confirmed in live site HTML/CSS
> - `OBSERVED` = directly visible in screenshots (not yet confirmed in source)
> - `INFERRED` = reasonable interpretation, low confidence
> - `UNKNOWN` = cannot be determined, must be verified
>
> Verified hex/font values below come from live-site CSS and may be used. Anything still tagged UNKNOWN must not be invented.

## 0. Verified Design Tokens (live site)

* `VERIFIED` Stack: Next.js (App Router, `__next_f` flight data) + Tailwind utility classes + CSS variables. `class="dark"`, `color-scheme: dark`, `theme-color: #000000`.
* `VERIFIED` Fonts:
  * Display: `"Heal the Web"` — `/fonts/HealTheWebA-Regular.otf` (opentype, weight 400 only), fallback `system-ui, sans-serif`. Utility: `.text-display { font-family: var(--font-display); letter-spacing: -.01em; font-weight: 400 }`.
  * Display-b: `"Heal the Web B"` — `/fonts/HealTheWebB-Regular.otf` (opentype, weight 400 only). Utility: `.text-display-b { font-family: var(--font-display-b); letter-spacing: .02em; font-weight: 400 }`.
  * Sans: `Geist` (weights 100–900 variable, `--font-sans`), Mono: `JetBrains Mono` (weights 100–800, `--font-mono`), plus `Instrument Sans` (400–700, `--font-instrument`) — all via `next/font`, Arial fallbacks with size-adjust.
  * No bold display weight exists — emphasis is via size/color/spacing, not weight.
* `VERIFIED` Colors (`:root` and `.dark` identical):
  * `--prism-bg: #000` — page background
  * `--prism-surface: #0a0a0a` — card/popover/sidebar fill (`--card`, `--popover` also `#0a0a0a`)
  * `--prism-text: #fafafa` — primary text (`--foreground`, `--card-foreground` also `#fafafa`)
  * `--prism-text-muted: #888` — secondary text (`--muted-foreground` also `#888`)
  * `--prism-border: #ffffff26` — borders = white at ~15% (`--border`, `--sidebar-border` same)
  * `--prism-accent: #ff0080` — accent (`--primary`, `--accent`, `--ring`, `--selection-color` all `#ff0080`); selection text on accent is `#000`
  * `--secondary / --muted: #1a1a1a` (secondary surfaces), `--input: #ffffff1a`, `--destructive: #ff3b30`
  * Domain accents: `--domain-ai: #0ff`, `--domain-biotech: #39ff14`, `--domain-systems: #bf5af2`, `--domain-infosec: #ff3b30`, `--domain-projects: #ff9500`
* `VERIFIED` Radius: `--radius: 0` — square corners are a token, not an accident.
* `VERIFIED` Layout skeleton (home `/`):
  * Root: `min-h-screen flex flex-col lg:flex-row` (+ `contain-layout`).
  * Mobile dot strip: `lg:hidden h-[25vh] relative shrink-0`, canvas inside `absolute inset-0 overflow-hidden`.
  * Content: `w-full lg:w-[45%] min-h-[75vh] lg:min-h-screen flex flex-col justify-between p-8 lg:p-12 xl:p-16 bg-black relative z-10`.
  * Dot panel: `hidden lg:block w-[55%] min-h-screen relative`, canvas inside `absolute inset-0 overflow-hidden`.
* `VERIFIED` Layout skeleton (blog `/blog`): content `w-full lg:w-[55%]`, dot panel `hidden lg:block w-[45%]` — proportions are mirrored vs. home (45/55 ↔ 55/45).
* `VERIFIED` Content padding convention: `px-6 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 lg:py-16` (blog body) and `p-8 lg:p-12 xl:p-16` (home column).
* `VERIFIED` Type scale (Tailwind classes, display face unless noted):
  * Wordmark: `text-5xl lg:text-6xl xl:text-7xl text-display tracking-tight`
  * Page title (BLOG): `text-4xl sm:text-5xl lg:text-6xl text-display text-prism-accent leading-tight`
  * Quote: `text-3xl lg:text-4xl xl:text-5xl text-display leading-tight mb-8`
  * Attribution: `text-xl lg:text-2xl text-display-b` in `text-prism-text-muted`
  * Support line: `text-xs text-display`
  * Nav: `text-lg lg:text-xl text-display tracking-widest`
  * Card title: `text-xl lg:text-2xl text-display tracking-tight`
  * Card excerpt: `text-sm lg:text-base leading-relaxed` in muted, `line-clamp-2 mb-6`
  * Tags: `text-xs text-display-b tracking-widest uppercase text-prism-text-muted/70 bg-prism-bg/50 px-2 py-1`
  * Metadata: `text-xs text-prism-text-muted/60`, row `flex items-center gap-4`
  * CLOSED badge: `border border-prism-border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-prism-text-muted`
* `VERIFIED` Borders: `border border-prism-border` on cards, icon box (`w-12 h-12 ... flex items-center justify-center`), CLOSED badge. No rounded classes observed — consistent with `--radius: 0`.
* `VERIFIED` Links/hover (home nav): `transition-colors`, default `text-prism-text-muted` (JOIN) — hover `hover:text-prism-accent hover:underline underline-offset-4`; arrows `lucide-arrow-up-right w-5 h-5 opacity-60 group-hover:opacity-100` (JOIN: `opacity-50`). Socials: `w-4 h-4 text-prism-text-muted hover:text-white transition-colors`. Back link: `text-display-b text-prism-text-muted/60 hover:text-prism-text transition-colors ... text-sm tracking-wide uppercase`.
* `VERIFIED` Card hover (blog): card `hover:border-prism-accent/50 transition-all duration-500`; title `group-hover:text-prism-accent transition-colors duration-300`; overlay `absolute inset-0 bg-gradient-to-br from-prism-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`; bottom bar `absolute bottom-0 left-0 h-[2px] bg-prism-accent w-0 group-hover:w-full transition-[width] duration-500`.
* `VERIFIED` Sticky blog header: `sticky top-0 z-50 bg-black/90 backdrop-blur-md`, inner `px-6 sm:px-8 lg:px-12 xl:px-16 py-4 flex items-center justify-between`.
* `VERIFIED` Dot-field implementation: `<canvas class="w-full h-full touch-none" style="cursor:crosshair">` — canvas-based, pointer-interactive (not a static image). Exact render algorithm lives in hashed JS chunks — not inspected.
* `VERIFIED` Entrance motion exists: inline `opacity:0` + `translateY(12px)` / `translateX(-10px)` / `translateY(30px)` on home blocks and blog sections (JS-driven reveal). Easing/duration tokens not extracted.
* `VERIFIED` Icons: Lucide (`arrow-up-right`, `arrow-left`, `book-open`, stroke-width 1.5–2) + inline brand SVGs for socials (GitHub/X/Instagram/Bluesky/Mastodon/LinkedIn/mail).
* `VERIFIED` No top navbar on home; blog uses sticky mini-header with `← Chroma` back link only.

## 1. Overall Layout / Page Structure

* `OBSERVED` Two-column split on desktop: content column left, full-height decorative dot-field right.
* `VERIFIED` Home is 45% content / 55% dot-field; blog is 55% content / 45% dot-field. Proportions are per-page, not a single global split.
* `VERIFIED` Mobile stacks vertically with a `h-[25vh]` dot strip on top and `min-h-[75vh]` content below.
* `OBSERVED` Left column is left-aligned with a consistent left gutter and large top/left padding.
* `OBSERVED` Vertical stacking with generous whitespace between blocks: header > description > cards / header > quote > nav > socials.
* `OBSERVED` Blog page has a back link `← Chroma` top-left (verified: sticky header, uppercase display-b, arrow-left icon).
* `INFERRED` Right decorative panel is persistent across pages, not page-specific (verified on `/` and `/blog`; other routes not checked).
* `UNKNOWN` Max page width cap (columns are viewport fractions; no container max observed), grid columns, vertical rhythm values.
* `UNKNOWN` Footer existence (none observed in inspected fragments), header behavior beyond blog sticky bar.

## 2. Backgrounds

* `VERIFIED` Page: `#000` (`--prism-bg`, `bg-black`). Card: `#0a0a0a` (`--prism-surface`). Flat, no static gradient.
* `OBSERVED` Right panel: black base with hot-pink/magenta halftone dot matrix. Dots vary in size/density to form soft clusters. No glow.
* `UNKNOWN` Exact dot-field render algorithm/colors (canvas JS not inspected). Accent dots presumably use `--prism-accent`.

## 3. Colors

* `VERIFIED` See §0 tokens: text `#fafafa`, muted `#888`, accent `#ff0080`, border `#ffffff26`, surface `#0a0a0a`, bg `#000`.
* `OBSERVED` No blue/purple AI palette, no neon glow, no shadows static.
* `UNKNOWN` Semantic colors beyond `--destructive: #ff3b30`: success/warning/focus-visible/disabled states — none observed.

## 4. Typography — Family

* `VERIFIED` Display: `"Heal the Web"` (A) + `"Heal the Web B"` (B), OTF in `/fonts/`, weight 400 only, `font-display: swap`. Fallback `system-ui, sans-serif`.
* `VERIFIED` Sans/mono/body: Geist, JetBrains Mono, Instrument Sans via `next/font`.
* `VERIFIED` Tags/metadata/CLOSED/support use `text-display-b` or `font-mono` — the "micro-label face" is Display-B or JetBrains Mono, not a third display family.
* `UNKNOWN` Font license/redistribution terms for HealTheWeb OTFs — do NOT copy `/fonts/*` into this repo without verifying. Verify sourcefoundry/license with Chroma maintainers.

Temporary rule: do not substitute a lookalike. Until font files + license are cleared, use system sans + explicit `TODO: replace with verified Chroma font` until verified.

## 5. Typography — Weight / Hierarchy

* `VERIFIED` All display usage is weight 400 with size/color/spacing doing the work; letter-spacing −0.01em (display) / +0.02em (display-b).
* `OBSERVED` Relative hierarchy, largest to smallest:
  1. Site wordmark `Chroma` / Page title `BLOG` — extra-large, dominant.
  2. Hero quote — large, multi-line statement.
  3. Card title — medium, two lines max in samples.
  4. Page description / card excerpt — small body.
  5. Support line / attribution / metadata / tags — extra-small muted.
* `UNKNOWN` Numeric body weights (Geist/Instrument range 400–700 available; actual body weight class not extracted per element).

## 6. Capitalization

* `OBSERVED` ALL CAPS: `Chroma`, `BLOG`, nav items, tags, badge (`CLOSED`).
* `OBSERVED` Sentence case: hero quote, page description, card titles, card excerpts, support line.
* `VERIFIED` Tags carry explicit `uppercase`; back-link/nav text is authored uppercase (tracking-widest). Whether all nav uses `uppercase` vs. authored caps not confirmed per element — prefer `uppercase` + tracking for chrome labels when implementing.
* `UNKNOWN` CSS `text-transform` vs. authored caps for wordmark/headings.

## 7. Letter Spacing / Line Height

* `VERIFIED` `.text-display` −0.01em / `.text-display-b` +0.02em; nav `tracking-widest`; tags `tracking-widest`; CLOSED `tracking-[0.16em]`; wordmark/card titles `tracking-tight`.
* `VERIFIED` Quote/title `leading-tight`; excerpt `leading-relaxed`.
* `UNKNOWN` Readability `max-width` scale beyond excerpt `max-w-xl` on blog description.

## 8. Borders

* `VERIFIED` `1px` Tailwind `border` in `border-prism-border` (`#ffffff26`); `--radius: 0` — square corners are the system.
* `OBSERVED` blog cards, small book-icon box next to `BLOG`, `CLOSED` badge all follow this.

## 9. Spacing / Page Width / Alignment

* `VERIFIED` Padding conventions in §0. Blog article gaps: header block `space-y-12`, card list `space-y-4`, card padding `p-6 lg:p-8`.
* `OBSERVED` Left-aligned throughout. No centered text observed.
* `OBSERVED` Airy, low density: few elements per viewport, large gaps between header, description, cards; large gaps between nav rows (`space-y-3` on home nav).
* `UNKNOWN` A global spacing scale beyond observed classes; page max-width cap.

## 10. Navigation

* `VERIFIED` Home nav routes: `/join` (JOIN + CLOSED, `aria-label="JOIN — applications closed"`), `/domains`, `/members`, `/events` (has `data-home-events-vt="home-events"` view-transition marker), `/blog`, external `https://github.com/Chroma-MIT` (CODE), `/showcase`.
* `OBSERVED` Vertical text nav list, one item per line with `↗` arrow icons.
* `VERIFIED` Destinations above; social URLs: github `theprismfyi`, x `theprismfyi`, instagram `theprismfyi`, bsky `theprism.fyi`, mastodon `mastodon.social/@theprismfyi`, linkedin `company/theprismfyi`, mail `prism.mit@manipal.edu`. Note CODE points to `github.com/Chroma-MIT` while social icon points to `github.com/theprismfyi` — discrepancy recorded, not resolved.
* `UNKNOWN` Active state, mobile nav (none observed — home nav is in normal flow), full IA beyond these 7 items.

## 11. Links / Buttons

* `VERIFIED` Nav links: muted/white uppercase display text + arrow, hover accent + underline (`underline-offset-4`). No filled buttons observed on home/blog.
* `VERIFIED` `CLOSED` badge is the only badge element: outlined rect, mono 9px.
* `UNKNOWN` Button styles, form controls — none observed on inspected pages. Do not invent.

## 12. Cards / Lists / Tags

* `VERIFIED` Full card anatomy + hover system in §0. Whole card is wrapped in `<a class="block">` — the card itself is the click target.
* `VERIFIED` Tag anatomy: uppercase display-b muted on `bg-prism-bg/50`.
* `UNKNOWN` Truncation beyond `line-clamp-2` on excerpts; tag click behavior.

## 13. Iconography

* `VERIFIED` Lucide line icons (stroke 1.5–2, sizes `w-4`/`w-5`/`w-6`), inline brand SVG socials at `w-4 h-4`. Muted, small, never decorative-large.

## 14. Visual Density / Tone

* `OBSERVED` Minimal, editorial, brutalist-leaning: flat black, sharp edges, stark type contrast, one accent color, one decorative motif (dot-field).
* `OBSERVED` No illustrations, stock photos, 3D, blobs, glass (except sticky-header `backdrop-blur-md` — see discrepancies), carousels in these shots.

## 15. Responsive Behavior

* `VERIFIED` `flex-col lg:flex-row` split; `sm:` → `lg:` → `xl:` type/padding steps; dot-field collapses to `h-[25vh]` top strip under `lg`.
* `UNKNOWN` Behavior between breakpoints, nav wrapping on narrow screens, canvas DPR/resize handling.

## 16. Hover / Interaction / Motion

* `VERIFIED` `transition-colors` (nav/socials/title), `transition-all duration-500` (card border), `transition-opacity duration-500` (hover wash), `transition-[width] duration-500` (accent bar). Entrance reveals via inline opacity/translate (JS-driven).
* `VERIFIED` Canvas is pointer-interactive (`touch-none`, `cursor:crosshair`).
* `UNKNOWN` Easing curves, reveal trigger (IntersectionObserver presumed — not confirmed), `prefers-reduced-motion` handling, view-transition scope (`data-home-events-vt` hints at VT usage on events link only).

## 17. Explicitly NOT in References — Do Not Add

Gradients (static), glassmorphism (except the one verified sticky-header `bg-black/90 backdrop-blur-md`), glowing borders, neon, floating blobs, excessive shadows, large rounded cards/containers, 3D, decorative background shapes beyond the observed dot-field, random illustrations, purple/blue AI motifs, SaaS dashboard aesthetics.

> Discrepancy vs. original spec: the live site DOES use a `bg-gradient-to-br from-prism-accent/5` wash and `backdrop-blur-md`, but only as hover/sticky-header affordances — never as static page backgrounds. Keep static surfaces flat; hover affordances from §0 are the only approved exceptions.

## 18. Discrepancies (screenshots vs. live site — reported, not silently resolved)

1. Screenshots suggested "no gradients": live cards include a 5%-opacity accent gradient wash visible only on hover. Static screenshots could not show it.
2. Screenshots suggested "no glass": blog sticky header uses `bg-black/90 backdrop-blur-md`. Scoped to that bar only.
3. Home dot-field proportion reads ~45% in screenshots but measures `w-[55%]` in live HTML (content `lg:w-[45%]`); blog mirrors to 55/45. Treat proportions as per-page.
4. CODE link → `github.com/Chroma-MIT`, but footer social GitHub → `github.com/theprismfyi`. Both verified in same HTML snapshot; ask maintainers which is canonical before linking.
5. Screenshots are static: entrance animations, hover accent bar, underline reveals, and canvas interactivity all exist live but are invisible in stills.

## 19. What Remains UNKNOWN — Verify from Chroma Source/Maintainers

1. HealTheWeb font license + canonical acquisition (do not vendor OTFs yet).
2. Dot-field algorithm + config (density, radius mapping, pointer physics, accent usage, reduced-motion).
3. Reveal system (trigger, easing, durations beyond 300/500ms, reduced-motion).
4. View-transition usage (`data-home-events-vt`) and route-transition boundary behavior.
5. Form/table/dialog/focus-visible/disabled/empty states; event-specific patterns (countdown, leaderboard, team/submission panels per AGENTS.md §8–9).
6. Breakpoint behavior details, narrow-screen nav, canvas resize/DPR.
7. Favicon/OG assets, RSS, analytics/telemetry, SEO conventions.

  > Rule for Triad Tactics: if not in this spec or references, implement the simplest flat black/white/gray + single pink accent version consistent with above, and flag as `TODO: verify against Chroma source`.
