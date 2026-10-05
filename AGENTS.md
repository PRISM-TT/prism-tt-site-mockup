# Triad Tactics: AI Game Arena

## 1. Project

This is the official event website for:

**Triad Tactics: AI Game Arena**

The event is organized under **Chroma, the Computing & AI Student Club**.

The website is an extension of the existing Chroma website and must feel like
it belongs to the same design family.

The existing Chroma website is the primary visual reference.

Reference screenshots are stored in:

`docs/references/`

The design specification is stored in:

`docs/design/Chroma-DESIGN-SPEC.md`


---

# 2. Core Principle

## Chroma-Inspired, Not Chroma-Recreated

The Triad Tactics website belongs to the Chroma visual family, but it is NOT
a recreation or clone of the Chroma homepage.

Use Chroma as a visual/design-language reference, not as a page-layout
template.

The event website should feel like it belongs to the same design family as
Chroma while having its own composition and information architecture
appropriate for an AI game competition.

When making a design decision:

1. Check `docs/design/Chroma-DESIGN-SPEC.md`.
2. Check the reference screenshots in `docs/references/`.
3. Apply the documented Chroma design language to the needs of Triad Tactics.
4. If the answer is still unknown, prefer the simplest implementation
   consistent with the established visual language.
5. Do not invent elaborate visual patterns just to fill space.
6. If something important is unknown, explicitly flag it rather than
   confidently inventing it.

The intended result is:

> Chroma's visual language applied to an AI game competition.

NOT:

> Chroma's homepage with the content replaced.


---

# 3. Design Rules

Chroma is the visual source of truth for the **design language**.

Inherit from Chroma:

- color system
- typography character
- typography hierarchy
- capitalization conventions where appropriate
- letter spacing
- spacing philosophy
- square geometry
- thin borders
- high contrast
- editorial/minimal visual language
- restrained interactions
- visual density
- responsive design principles
- visual restraint

Do NOT copy from the Chroma homepage:

- exact homepage layout
- exact section arrangement
- exact content
- exact navigation structure
- red/pink dot-grid or canvas
- Shannon quote
- Chroma-specific decorative elements
- exact homepage composition

The event's information architecture and composition must be designed
specifically for Triad Tactics.

The three games, competition format, teams, event status, and 24-hour
development period should determine the event website's hierarchy.

Do not force the event into Chroma's existing homepage structure.

## Composition

Chroma's visual language does not require every Triad Tactics page to use
the same composition as the Chroma homepage.

Choose layouts based on the content and purpose of each event page.

Asymmetric layouts, large typography, whitespace, lists, borders, and other
Chroma-inspired techniques may be used when they improve the event's
information hierarchy.

Do not add empty space, decorative elements, or split-screen regions merely
because they exist on the Chroma homepage.

Every major visual region should have a clear purpose.

## Avoid Generic AI / SaaS Design

The website must NOT look like a generic AI hackathon, SaaS dashboard,
startup landing page, or "AI-themed" website.

Do NOT introduce these unless they are explicitly justified by the Chroma
design language or the needs of the event:

- gradients
- glassmorphism
- glowing borders
- neon effects
- floating blobs
- excessive shadows
- excessive rounded cards
- giant rounded containers
- 3D elements
- decorative background shapes
- random illustrations
- unnecessary icons
- excessive animations
- parallax effects
- generic AI visual motifs
- purple/blue AI color schemes
- generic SaaS dashboard aesthetics

"Make it look better" means:

> Find concrete problems in the current implementation and correct them
> using the established design language.

It does NOT mean:

> Invent a new visual identity.


---

# 4. Typography

Never guess the Chroma font.

Use the font information documented in:

`docs/design/Chroma-DESIGN-SPEC.md`

If the font has not been verified, do not substitute a random "similar" font
without explicitly stating that it is a temporary implementation.

Typography should be treated as a first-class part of the design system.

Do not independently choose:

- heading fonts
- body fonts
- arbitrary font weights
- arbitrary letter spacing
- arbitrary text transforms

If a verified Chroma font is identified but its licensing or authorization
for this project is unresolved:

- do not copy or vendor the font without authorization
- do not download it from an unauthorized source
- use the documented fallback strategy temporarily
- leave a clear TODO for authorized font integration


---

# 5. Reference Images

Reference images in:

`docs/references/`

are design references only.

Do not copy them into `public/` unless an asset is intentionally being used
by the actual website.

When implementing UI, compare against the references rather than relying on
memory.

The references establish visual language, not a requirement to reproduce
their exact layouts or decorative elements.


---

# 6. Event Information

The official event rulebook is the source of truth for event-specific
information.

The event specification is stored in:

`docs/EVENT-SPEC.md`

When implementing event information, consult both:

1. `docs/EVENT-SPEC.md`
2. `docs/TechTatva_AI_Game_Arena_Rulebook.pdf`

Do not invent:

- event dates
- registration deadlines
- contact information
- prize amounts
- submission URLs
- organizer names
- scoring rules
- game rules
- eligibility requirements
- technical requirements

If information is not available yet, use an explicit placeholder or mark it
as TODO.

Never fabricate realistic-looking event information.

The event consists of:

- Bluff
- UNO
- Chess

Event-specific rules and constraints must be taken from the official event
specification/rulebook.

If `EVENT-SPEC.md` marks information as `UNKNOWN`, `INFERRED`, or `PROPOSED`,
do not silently present it as confirmed event information.


---

# 7. Technology Stack

## Frontend

- Next.js
- React
- TypeScript
- Bun

## Backend

- Express
- TypeScript
- Bun

The frontend communicates with the backend through a defined REST API.

Do not introduce another backend platform or service unless explicitly
requested.

Do not replace Express with:

- Supabase
- Firebase
- Next.js API routes
- another BaaS
- another backend framework

unless explicitly instructed.


---

# 8. Next.js / React Architecture

Follow modern Next.js and React best practices.

Prefer Server Components by default.

Use `"use client"` only when the component actually requires:

- React state
- event handlers
- browser APIs
- effects
- client-side interaction

Keep client boundaries as small as practical.

Do not turn entire pages into Client Components because one small child
component needs client-side behavior.

Examples of naturally interactive components include:

- countdown timer
- event timer
- login forms
- team creation/joining
- submission forms
- interactive leaderboard controls


---

# 9. Component Design

Create components around actual reusable UI or meaningful behavior.

Prefer components such as:

- Navbar
- Countdown
- GameCard
- Leaderboard
- TeamPanel
- SubmissionPanel

These are examples, not mandatory components.

Do not create a component for every:

- heading
- paragraph
- wrapper
- small piece of static markup

Avoid over-componentization.

Create a component when:

- the UI is reused
- the component has meaningful behavior
- the component has a coherent responsibility
- isolating it improves readability or maintainability

Do not create abstractions purely because an AI-generated architecture
suggests them.


---

# 10. Event Timer

Event timing must eventually be server-authoritative.

Do not implement the event lifecycle using:

- page-load time
- browser-local assumptions
- "24 hours from now"
- hardcoded fake timestamps

The backend should provide authoritative event timestamps once they are
confirmed.

The frontend may display:

- countdown before the event
- remaining event time during the event
- event-ended state after the event

Until authoritative timestamps are available, use an explicit unresolved
state such as:

`EVENT TIME TBA`

Do not fabricate countdown values.


---

# 11. Leaderboard

Leaderboard data must ultimately come from the backend.

Do not hardcode realistic-looking rankings or scores.

The leaderboard should be designed so that:

- overall results can be displayed
- per-game results can be supported if confirmed
- live/final state can be supported when the backend contract is defined
- scoring configuration is centralized rather than duplicated throughout UI

The rulebook's proposed 25% Bluff / 25% UNO / 50% Chess weighting is
**provisional** and must not be presented as final unless organizers confirm
it.

If the weighting is displayed before confirmation, explicitly label it as
proposed/unconfirmed.


---

# 12. Teams

The rulebook specifies:

- team size: 1–5 participants
- one team spans all three rounds
- each team may submit one submission per game

Backend validation must enforce event constraints.

Do not rely only on frontend validation.

Team creation/joining behavior should not be invented until the exact flow
is confirmed.

Examples of unresolved details include:

- invite codes
- join approval
- team naming rules
- membership locking
- multi-team membership


---

# 13. Submissions

Submission behavior must follow the official rulebook.

The system must account for:

- one submission per game
- official evaluation harness
- Dockerfile requirements
- organizer-defined input/output format
- live testing
- final valid submission within the official submission window

Do not invent:

- submission endpoints
- file formats
- size limits
- submission APIs
- feedback formats
- deadlines

until those details are confirmed.

The backend must enforce submission constraints rather than relying solely on
frontend controls.


---

# 14. Game-Specific Constraints

## Bluff

The rulebook states:

- machine-learning models are permitted
- LLMs and language-model-based agents are not permitted
- organizers provide the game repository and evaluation harness
- organizer-defined APIs/inputs and output format must be followed
- no external tools or human intervention during evaluation

Do not invent additional Bluff rules.

## UNO

The rulebook states:

- machine-learning models are permitted
- LLMs and language-model-based agents are not permitted
- organizers provide the game repository and evaluation harness
- organizer-defined APIs/inputs and output format must be followed
- no external tools or human intervention during evaluation

Do not invent additional UNO rules.

## Chess

The rulebook states:

- only organizer-approved language models may be used
- the system must rely on the fine-tuned LLM for move generation
- external chess algorithms are prohibited
- chess engines are prohibited
- search algorithms are prohibited
- rule-based move-selection systems are prohibited
- internet, external tools, external APIs, search engines, and other external
  information sources are prohibited during evaluation
- final ranking uses a tournament-style format

The organizer-approved model list is not currently defined in the rulebook.

Do not invent the approved model list.

Do not invent the exact tournament structure or time control.

Do not interpret an ambiguous harness boundary as permission to introduce
algorithmic game-playing components.


---

# 15. Disqualification

Disqualification rules must be taken from the official rulebook.

Do not invent additional disqualification criteria.

The UI may summarize documented disqualification conditions, but must not
create new competition rules.


---

# 16. Authentication

Authentication is handled through the Express backend.

The exact authentication method is currently unresolved.

Do not assume:

- email/password
- Google OAuth
- GitHub OAuth
- college SSO
- magic links
- any particular session/token implementation

until the authentication requirements are confirmed.

Do not install or introduce an authentication platform unless explicitly
requested.


---

# 17. API Architecture

The frontend communicates with the Express backend through REST APIs.

Do not use Next.js API routes as a replacement backend.

Do not couple frontend UI directly to database logic.

The intended architecture is:

```text
Next.js frontend
       |
       | REST API
       v
Express backend
       |
       v
Database

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Owner-approved exceptions (hero only)

These override the "Avoid Generic AI / SaaS Design" list ONLY where stated:
- The hero `HeroBackdrop` may render a 2D canvas of slowly drifting, thin-outlined
  chess pieces, playing cards and generic UNO-style cards in the white/pink palette.
- Cards and pieces may slowly flip on their vertical axis (2D scaleX only).
- Constraints: no gradients, glow, blur, shadows or real 3D; max ~30 objects; no mouse or
  scroll parallax; paused when the tab is hidden; static when prefers-reduced-motion is set.
- Countdown digits may animate (short vertical roll, 200ms or less).
- The hero navigation row may sit below the countdown.
Everything else on the avoid list still applies.

- The backdrop may be a fixed full-window layer behind every section of the home page,
  dimmed to 50% opacity once the user scrolls past the hero.
- UNO-style cards in the backdrop may use thin red, blue, green and yellow outlines
  (outlines only, low alpha, no fills, try glow). Joker cards may be added to the card mix.
  - A one-time intro may run on first load of the home page (once per browser session): a black
  full-window overlay with "Chroma PRESENTS" and "TRIAD TACTICS" for about 1 second, then ONE soft
  solid-colour flash (no gradients or glow, peak opacity 0.85, under 400ms), then the backdrop
  shapes briefly speed up and settle. Skipped when prefers-reduced-motion is set, and skippable
  by click or key. Page scroll is locked only while it runs.
- The home hero shows ONLY the countdown over the backdrop. The navigation row, title and event
  details appear below it on scroll; the nav row may be sticky with a solid black background.

  ## Owner-approved pages
- Pages /register, /sign-in, /teams and /join-team may be built as front-end shells in the Chroma
  style. There is NO working backend yet: submission is not wired to anything and must say so
  honestly. Sign-in by registered name (not team name) is the owner's intended flow; the
  verification method is still undecided. No auth libraries, no invented endpoints, no personal
  data stored in the browser, no fake teams or scores.