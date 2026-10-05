# Triad Tactics: AI Game Arena

Event website for Triad Tactics (TechTatva 2026 · Chroma), organized by Chroma.

## Local preview

```sh
bun install
bun run dev
```

Open http://localhost:3000. Run `bun run build` for the production and TypeScript checks.

## Pages

- `/`: full-screen countdown entrance, then the event, schedule, three games, and team invitation. The countdown docks into the sticky navigation on scroll.
- `/teams`: searchable directory layout with explicitly labeled roster previews.
- `/teams/preview-a`, `/teams/preview-b`, `/teams/preview-c`: member-slot previews.
- `/join-team`: team name and password form; team profile links prefill the name.
- `/sign-in`: registered-name sign-in form.
- `/uno`, `/bluff`, `/chess`: game requirements and model restrictions.

Sign-in and joining are frontend previews. No credentials or participant data are sent or stored. The team entries are layout placeholders, not registrations.

The event starts **October 14, 2026, 1:00 pm IST**. The timer first counts down to opening, then counts down the 24-hour window, ending October 15 at 1:00 pm IST. Configuration and phase calculation live in `lib/event.ts`.

Design direction: `docs/design/TRIAD-CYBERPUNK.md`. Event details: `docs/EVENT-SPEC.md` and the official rulebook.

Motion uses the existing GSAP and ScrollTrigger dependencies, with route cleanup and reduced-motion support. Section reveals, staggered card entrances, the unfolding game illustration, and control hover effects share the same motion direction.
