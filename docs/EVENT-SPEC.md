# Triad Tactics: AI Game Arena — Event Specification

> Purpose: separate event/product requirements from the Chroma visual design
> specification (`docs/design/Chroma-DESIGN-SPEC.md`). Design questions go there;
> event-fact questions go here.
>
> Authoritative sources for event facts:
> 1. The official rulebook: `docs/TechTatva_AI_Game_Arena_Rulebook.pdf`
>    ("TechTatva 2026 – AI Game Arena Rulebook") — primary source.
> 2. `AGENTS.md` §6 — project-level constraints (terminology, forbidden
>    inventions, games list).
>
> Tagging: `FACT` = stated in the rulebook or AGENTS.md (source noted) ·
> `INFERRED` = implied by AGENTS.md component/architecture hints, not confirmed ·
> `UNKNOWN` = not stated in either source. Do not treat INFERRED/PROPOSED items
> as facts.

## 1. Event Identity

* `FACT (rulebook)` Event name: **Triad Tactics: AI Game Arena**.
* `FACT (rulebook)` Category name: **Chroma**. Parent event: **TechTatva 2026**.
* `FACT (rulebook)` Format: a **three-round AI competition** — teams develop and
  submit machine-learning models or fine-tuned language models that compete
  under a standardized evaluation harness.
* `FACT (AGENTS.md)` Organizer: **Chroma, the Computing & AI Student Club**.
* `FACT (AGENTS.md)` This site is the official event website and must feel like
  an extension of the existing Chroma website (AGENTS.md §1–2).
* `CONFIRMED (organizer, October 5, 2026)` The 24-hour event starts October 14, 2026 at 1:00 pm IST and ends October 15, 2026 at 1:00 pm IST. Per-round schedules remain unconfirmed.
* `UNKNOWN` Registration window (open/close deadlines).
* `CONFIRMED (organizer context)` Display timezone: IST (Asia/Kolkata, UTC+05:30).
* `UNKNOWN` Venue / online / hybrid format.
* `UNKNOWN` Contact information / support channel.
* `UNKNOWN` Eligibility beyond team size (institution, year, other).
* `UNKNOWN` Official submission URLs / endpoints.

## 2. Games (Rounds)

* `FACT (rulebook)` Exactly three rounds, in order:
  1. Round 1 — **Bluff**: ML model plays Bluff against other submitted models.
  2. Round 2 — **UNO**: ML model plays UNO against other submitted models.
  3. Round 3 — **Chess**: fine-tuned language model (+ optional harness) plays
     Chess against other teams' fine-tuned models.
* `FACT (rulebook)` Competition model is **model-vs-model under a standardized
  evaluation harness** — participants do NOT play the games directly. The
  earlier human-vs-agent question is resolved: all three rounds are
  submit-a-model competitions.
* `FACT (rulebook)` The 24-hour development/testing period covers **all three
  rounds** (development, testing, iteration, submission preparation).
* `UNKNOWN` Whether rounds run sequentially or in parallel within the 24 hours.
* `UNKNOWN` Exact game implementations: Bluff follows "the official Bluff rule
  set defined by the organizers" and UNO follows "the official UNO rulebook as
  specified by the organizers" — neither rule set is included in the rulebook.
* `UNKNOWN` Chess time control, pairing format details beyond "tournament-style".

## 3. Team Requirements

* `FACT (rulebook)` Team size: **1–5 participants** (solo participation allowed).
* `FACT (rulebook)` One team spans all three rounds (single team, one
  submission per game — §5).
* `INFERRED` Teams exist in-app: AGENTS.md names `TeamPanel` and "team
  creation/joining" as expected interactive components.
* `OWNER-APPROVED (implementation plan and follow-up, October 6, 2026)` Teams and leadership are imported from Techfest; participants are assigned automatically. This supersedes the earlier team-password joining shell. Each participant belongs to one team. Public rosters contain usernames (or anonymous participant labels) and leadership; imported real names stay private. Participants may set a unique username once. Verified leaders may set an absent team name once; later renaming is unavailable. Exact export mapping and later membership edits remain deferred.
* `UNKNOWN` Whether team membership is locked after registration or editable.
* `IMPLEMENTATION POLICY` Initial names use 2–60 characters, trimmed, without control characters; this is a site validation choice, not a competition rule.
* `UNKNOWN` Whether a participant may belong to multiple teams (rulebook bans
  submitting another team's work and unauthorized collaboration, but does not
  explicitly address multi-team membership).

## 4. Authentication / Account Requirements

* `INFERRED` Accounts exist: AGENTS.md names "login forms" as expected
  interactive components, and team/submission flows imply identity.
* `OWNER-APPROVED (implementation plan, October 6, 2026)` Sign-in uses registration number and password. Activation and reset verify an OTP sent to the imported email, followed by a single-use password grant. Passwords, codes and grants stay in component memory. Express issues opaque HttpOnly cookie sessions; reset revokes existing sessions.
* `OWNER-CONFIRMED (October 6, 2026)` Registration numbers contain 12 digits. The first two digits identify the year; the last six are unique within that year. Sign-in requires the full number. The middle four digits have no defined meaning in this application.
* `OWNER-APPROVED (development only, October 6, 2026)` A temporary dummy OTP adapter uses `123456` for eligible imported accounts. No email is sent; the UI identifies test mode. Production rejects this adapter. Challenge expiry, attempt limits and single-use authorization still apply.
* `DEFERRED` Production email provider selection and the mapping from the actual Techfest export. Production activation and reset are unavailable until real delivery is configured. No real participant imports have been performed; temporary synthetic accounts are available for development tests.
* `UNKNOWN` Roles (participant, organizer/admin, other) and permissions.
* `IMPLEMENTED` The Express REST API owns participant identity; endpoint contracts are documented in `backend/README.md` and `shared/contracts.ts`.

## 5. Submission Requirements

* `FACT (rulebook)` Each team may submit **only one submission per game**
  (single final submission counts; enforced by disqualification criterion §10).
* `FACT (rulebook)` Submissions must include/run with the **official evaluation
  harness**; teams must provide a **Dockerfile** so the evaluation environment
  is reproducible. Organizers provide the harness + Dockerfile baseline for
  local reproduction.
* `FACT (rulebook)` Submissions must accept the organizer-provided APIs/inputs
  and return outputs in the organizer-defined format; anything that does not
  run correctly with the harness or violates the I/O format is disqualified.
* `FACT (rulebook)` Environment setup follows the organizer-specified procedure,
  **including `uv` where applicable** (Bluff/UNO).
* `FACT (rulebook)` A **live testing system** runs during the event: teams may
  submit current models, receive performance feedback, and iteratively tune
  before final evaluation.
* `FACT (rulebook)` **Only the final valid submission submitted within the
  official submission window** counts for final scoring.
* `UNKNOWN` Exact submission endpoint/channel (in-site upload vs. external).
* `UNKNOWN` Submission size limits, file-type constraints beyond Dockerfile +
  harness compatibility.
* `UNKNOWN` Official submission window boundaries (dates/times).
* `UNKNOWN` Live-testing feedback shape (scores? rankings? error logs?) and
  rate limits.
* `UNKNOWN` REST API contract for all of the above (Express backend, AGENTS.md
  §7).

## 6. Bluff — Rules / Restrictions

* `FACT (rulebook)` Round 1. Participants develop a **machine-learning model**
  to play Bluff against other submitted models.
* `FACT (rulebook)` **Only machine-learning models permitted. LLMs and
  language-model-based agents are NOT permitted.**
* `FACT (rulebook)` Organizers provide the game repository and evaluation
  harness; setup via the specified procedure (including `uv` where applicable).
* `FACT (rulebook)` Model must accept organizer APIs/inputs and return outputs
  in the predefined format; game logic follows the organizers' official Bluff
  rule set.
* `FACT (rulebook)` **No external tools, human intervention, or unauthorized
  communication during evaluation.**
* `FACT (rulebook)` Matches may continue until a final player/team remains,
  allowing a complete ranking of submissions.
* `UNKNOWN` The official Bluff rule set itself (referenced, not included).
* `UNKNOWN` Move/time constraints, observation/action schemas.

## 7. UNO — Rules / Restrictions

* `FACT (rulebook)` Round 2. Participants develop a **machine-learning model**
  to play UNO against other submitted models.
* `FACT (rulebook)` **Only machine-learning models permitted. LLMs and
  language-model-based agents are NOT permitted.**
* `FACT (rulebook)` Organizers provide the game repository and evaluation
  harness; setup via the specified procedure (including `uv` where applicable).
* `FACT (rulebook)` Model must accept organizer APIs/inputs and return outputs
  in the predefined format; interactions follow the organizers' official UNO
  rulebook.
* `FACT (rulebook)` **No external tools, human intervention, or unauthorized
  communication during evaluation.**
* `FACT (rulebook)` Matches may continue until a final player/team remains,
  allowing a complete ranking of submissions.
* `UNKNOWN` The official UNO rulebook itself (referenced, not included).
* `UNKNOWN` Move/time constraints, observation/action schemas.

## 8. Chess — Rules / Restrictions

* `FACT (rulebook)` Round 3. Participants **fine-tune a language model and/or
  develop a harness** to play Chess against other teams' fine-tuned models.
* `FACT (rulebook)` **Only language models on the organizer-provided approved
  list** may be used. The approved list itself is NOT in the rulebook (`UNKNOWN`
  — must be published by organizers).
* `FACT (rulebook)` Objective: fine-tune the pre-approved LLM for Chess
  performance and/or develop a harness around it.
* `FACT (rulebook)` **Prohibited algorithmic components: no external chess
  algorithms, chess engines, search algorithms, rule-based move-selection
  systems, or other algorithmic game-playing components.**
* `FACT (rulebook)` The submitted system **must rely on the fine-tuned LLM for
  move generation**.
* `FACT (rulebook)` During evaluation the LLM may NOT access: the internet,
  external tools, external APIs, search engines, or other external information
  sources.
* `FACT (rulebook)` Final Chess ranking via **tournament-style format**.
* `FACT (rulebook)` Only one Chess submission per team (reinforces §5).
* `UNKNOWN` Approved model list contents.
* `UNKNOWN` What "harness" may/may not contain (boundary between permitted
  harness and prohibited rule-based move selection is not precisely defined —
  see ambiguities).
* `UNKNOWN` Time control, pairing/tournament structure details.

## 9. Evaluation / Scoring

* `FACT (rulebook)` Final ranking is a **weighted aggregate score across the
  three rounds**, computed automatically from competition results (standings +
  tournament), not manual judging — "judging criteria" in the rulebook refers to
  this scoring formula.
* `FACT (rulebook)` **Proposed weighting: 25% Bluff, 25% UNO, 50% Chess —
  PROPOSED ONLY. The final weighting is subject to confirmation by the
  organizers.** Do NOT implement or display this as final; any UI showing it
  must label it proposed/placeholder.
* `FACT (rulebook)` Bluff and UNO rankings come from the final standings
  produced by the competition system (elimination until a final player/team
  remains).
* `FACT (rulebook)` Chess ranking comes from tournament-style evaluation.
* `FACT (rulebook)` Live-testing feedback may be used to improve submissions
  before final evaluation; only the final valid in-window submission scores.
* `UNKNOWN` Score units/normalization (how standings convert to points).
* `UNKNOWN` Tie-breaking rules.
* `UNKNOWN` Whether live/partial standings are shown during the event.

## 10. Disqualification Conditions

`FACT (rulebook)` — all of the following disqualify:

1. Submitting more than one submission for the same game.
2. Using LLMs in the Bluff or UNO rounds.
3. Using chess engines / external algorithms in the Chess round.
4. Using a model not on the organizer-approved list (Chess).
5. Accessing the internet, external tools, external APIs, search engines, or
   other unauthorized resources during Chess evaluation.
6. Manual intervention in, communication with, or modification of a submission
   while it is undergoing official evaluation.
7. Submitting a model/program that does not run with the organizer-provided
   evaluation harness or does not follow the required input/output format.
8. Tampering with the evaluation harness, game environment, leaderboard,
   scoring system, or infrastructure.
9. Exploiting implementation bugs/vulnerabilities instead of playing by the
   intended rules.
10. Plagiarism, unauthorized collaboration, or submitting another team's work.
11. Interfering with another team's submission, model, environment, or
    evaluation.
12. Any other behavior deemed unfair, disruptive, or contrary to official
    competition rules (organizer discretion).

## 11. Timer / Event Lifecycle Requirements

* `FACT (rulebook)` A bounded **24-hour development/testing period** covers
  development, testing, iteration, and submission preparation for all three
  rounds. An official submission window exists (only in-window final
  submissions score).
* `INFERRED` Countdown/event-timer UI is needed: AGENTS.md names `Countdown`
  and "countdown timer / event timer" as expected interactive components.
* `UNKNOWN` Window boundaries (dates/times), timezone.
* `UNKNOWN` Lifecycle phases beyond dev-window → final evaluation (e.g.
  registration phase, results phase) and transition behavior (auto-lock?
  leaderboard freeze?).
* `UNKNOWN` Countdown targets per page/state; server vs. client time source
  (server time SHOULD be authoritative; unconfirmed).

## 12. Leaderboard Requirements

* `INFERRED` A leaderboard exists: AGENTS.md names `Leaderboard` and
  "interactive leaderboard controls". Note the rulebook mentions leaderboard
  only as tamper-protected infrastructure (§10.8) — scope/columns are NOT
  specified there.
* `UNKNOWN` Scope (per game? overall? both?).
* `UNKNOWN` Columns (rank, team, score, wins/losses, other).
* `UNKNOWN` Update cadence (live during testing vs. final publish).
* `UNKNOWN` Interactivity of "controls" (game filter, pagination, search).
* `UNKNOWN` Visibility (public vs. participants-only).

## 13. Required User Flows

1. Discover event (landing) → view rounds/rules/restrictions → register/login.
2. Form team (1–5 members, spans all three rounds).
3. Prepare Dockerfile + harness-compatible model per round; verify locally.
4. Submit current model to live testing → receive feedback → iterate (within
   24-hour window).
5. Final submission per game (exactly one counts; in-window only).
6. Track phase/timer; view leaderboard / final results.

* Flows 1–2 are `INFERRED` from AGENTS.md component hints; flows 3–6 follow
  rulebook submission/evaluation mechanics (`FACT` for the mechanics,
  `INFERRED` for their in-app representation).
* `UNKNOWN` Guest (logged-out) visibility of rules/leaderboard.
* `UNKNOWN` Step gating (e.g. team required before submit) and error states.

## 14. Proposed Application Routes

`PROPOSED` — minimal route skeleton. Frontend is Next.js App Router; all data
mutations go through the Express REST API (AGENTS.md §7). Do NOT use Next.js
API routes as the backend.

| Route           | Purpose (proposed)                                              | Auth (proposed) |
|-----------------|-----------------------------------------------------------------|-----------------|
| `/`             | Event landing: identity, rounds overview, 24h window/timer      | Public          |
| `/games`        | Round list (Bluff, UNO, Chess) + restriction summaries          | Public          |
| `/games/[game]` | Per-round detail: model constraints, harness/Dockerfile notes   | Public          |
| `/rules`        | Full rules + disqualification criteria (rulebook-backed)        | Public          |
| `/login`        | Login (method UNKNOWN — placeholder only)                       | Public          |
| `/register`     | Account registration (fields UNKNOWN)                           | Public          |
| `/team`         | TeamPanel: create/join/view team (1–5 members)                  | Authenticated   |
| `/submit`       | SubmissionPanel: one final submission per game + live-test loop | Authenticated   |
| `/leaderboard`  | Leaderboard (scope/columns UNKNOWN)                             | TBD (UNKNOWN)   |

* `/rules` is new vs. the previous draft: the rulebook gives enough content
  (restrictions, DQ criteria, proposed weighting) to justify a dedicated page.
* Weighting shown anywhere must be labeled proposed/unconfirmed (§9).
* `UNKNOWN` Whether `/register` is separate from `/login`; admin routes;
  guest visibility of `/leaderboard`.

## 15. Information Still UNKNOWN — Organizer Confirmation Checklist

1. Dates, times, timezone, venue/format; registration deadline.
2. Submission endpoint/channel, size limits, live-feedback shape/rate limits.
3. Approved Chess model list.
4. Harness repo URLs, Dockerfile baseline, setup procedure, I/O schemas per
   round (referenced but not provided).
5. Official Bluff rule set and UNO rulebook contents (referenced, not included).
6. Chess tournament structure, time control, harness-vs-prohibited-algorithm
   boundary.
7. Final weighting confirmation (25/25/50 proposed only).
8. Score units/normalization, tie-breaks, live-standings visibility.
9. Auth method, registration fields, roles/sessions.
10. Team flow details (creation/join/locking/naming/multi-team).
11. Leaderboard scope/columns/cadence/visibility/controls.
12. Prizes: amounts (rulebook states prizes exist but gives no amounts — none
    documented here, none invented), per-round prize budget decision.
13. Contacts, organizer names, eligibility beyond team size.
14. REST API contract (endpoints, schemas, auth) for the Express backend.

---

## Appendix A — Minimum Data Model (proposal, frontend/backend contract TBD)

> Do NOT implement. Updated with rulebook constraints where available; auth and
> transport remain UNKNOWN. Backend is Express + TypeScript + Bun (AGENTS.md
> §7); model below is backend-agnostic, assumes UUID keys and UTC ISO
> timestamps — store choice unconfirmed.

```ts
// Identity. Auth method UNKNOWN — fields are the common minimum.
interface User {
  id: string;            // UUID
  email: string;         // unique; verification UNKNOWN
  displayName: string;
  // passwordHash / oauthSubject / institution / role: UNKNOWN — confirm
  role: "participant" | "organizer"; // PROPOSED; roles unconfirmed
  createdAt: string;     // ISO UTC
  updatedAt: string;     // ISO UTC
}

// Team. Size FACT: 1–5 members (rulebook). Enforce at app + API level once built.
interface Team {
  id: string;            // UUID
  name: string;          // uniqueness/naming rules UNKNOWN
  inviteCode?: string;   // PROPOSED join mechanism; flow UNKNOWN
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
  // INVARIANT (rulebook): memberCount BETWEEN 1 AND 5.
}

// Membership join table.
interface TeamMember {
  id: string;
  teamId: string;        // FK → Team
  userId: string;        // FK → User
  role: "captain" | "member"; // PROPOSED; confirm
  joinedAt: string;
  // UNIQUE(teamId, userId); multi-team membership: UNKNOWN
}

// Round catalog. FACT slugs/names; rules live in rulebook §6–8, not in code.
type GameId = "bluff" | "uno" | "chess"; // FACT (rulebook rounds)
type ModelClass = "ml-only" | "approved-llm"; // FACT: Bluff/UNO ml-only; Chess approved LLM
interface Game {
  id: GameId;
  name: "Bluff" | "UNO" | "Chess";
  modelClass: ModelClass;
  roundOrder: 1 | 2 | 3;
  status: "upcoming" | "open" | "closed"; // PROPOSED lifecycle; confirm
}

// Submission. FACT: exactly one final submission per (team, game).
// Artifact FACT: Dockerfile + harness-compatible model; I/O per organizer spec.
interface Submission {
  id: string;
  teamId: string;        // FK → Team
  gameId: GameId;        // FK → Game
  // UNIQUE(teamId, gameId) on FINAL submissions (rulebook §5/§10.1).
  // Live-test iterations precede the final; whether each iteration is a
  // Submission row vs. ephemeral test run: UNKNOWN (API design decision).
  artifactRef: string;   // Dockerfile + model bundle pointer (URL/storage key TBD)
  isFinal: boolean;      // only one isFinal per (teamId, gameId)
  status: "received" | "queued" | "evaluating" | "evaluated" | "rejected"; // PROPOSED
  createdAt: string;
}

// Score. Aggregation PROPOSED 25/25/50 — UNCONFIRMED, never treat as final.
interface Score {
  id: string;
  teamId: string;        // FK → Team
  gameId: GameId;        // FK → Game
  points: number;        // units/normalization UNKNOWN
  rank?: number;         // PROPOSED derived; tie-breaks UNKNOWN
  evaluatedAt: string;
}
// Leaderboard = derived query over Score (+ Team), NOT a stored table.
// Overall score = 0.25*bluff + 0.25*uno + 0.50*chess is PROPOSED ONLY (§9).
```

Relationships: User 1—N TeamMember N—1 Team; Team 1—N Submission; Game 1—N
Submission; (Team, Game) 1—N Score. Solo teams are single-member Teams
(rulebook permits size 1).

Open modeling questions remaining: auth/roles (§4), live-test iteration
representation, submission transport, score units/tie-breaks, leaderboard
scope, team-flow constraints.
