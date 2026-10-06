# Triad Tactics: AI Game Arena

Event website for Triad Tactics (TechTatva 2026 · Chroma), organized by Chroma.

## Local preview

```sh
bun install
cp .env.example .env.local
bun run dev
```

Open http://localhost:3000. Configure `NEXT_PUBLIC_API_ORIGIN` before starting or building Next.js. With no API origin or reachable backend, account and team pages show honest unavailable states. See [backend setup and REST contract](backend/README.md) for the separate Express/TypeScript/Bun API, PostgreSQL migrations and organizer import command.

## Pages

- `/`: existing arena design, event details and account activation links; countdown uses Express timestamps and server time, with `EVENT TIME TBA` when unavailable.
- `/register`: activate an imported Techfest account using registration number, email OTP and password setup. Event registration happens on Techfest.
- `/sign-in`: full 12-digit registration number and password; authenticated navigation shows My Team and logout.
- `/forgot-password`: verify the imported email, reset the password and revoke existing sessions.
- `/my-team`: assigned team, roster, team-ID fallback, initial naming for the verified leader and one-time public username setup.
- `/teams` and `/teams/[id]`: public directory and profiles, containing public usernames (or anonymous participant labels) and leadership; imported real names stay private.
- `/join-team`: redirects to `/my-team`; assignment comes from imports.
- `/uno`, `/bluff`, `/chess`: game requirements and model restrictions.

Email provider selection and mapping from the actual Techfest export are deferred. Production delivery remains unavailable until a real provider is configured. The current development environment uses an explicitly labeled dummy OTP adapter with code `123456`; production rejects dummy mode. The Supabase connection is configured in `backend/.env`, and the initial private application schema has been migrated. No real participants have been imported. Passwords, OTPs and password grants never enter browser storage or URLs. Submissions and results are deferred.

The event starts **October 14, 2026, 1:00 pm IST** and ends October 15 at 1:00 pm IST, confirmed in `docs/EVENT-SPEC.md`. Configure both backend timestamps to serve that authoritative window.

```sh
bunx tsc --noEmit
bun run build
bun run --cwd backend typecheck
bun run --cwd backend test:native
```

Design references available in this checkout: `docs/design/PRISM-DESIGN-SPEC.md` and `docs/design/TRIAD-CYBERPUNK.md`. The named `docs/design/Chroma-DESIGN-SPEC.md` and `docs/references/` are absent. Existing fonts, styles and motion were retained. Event details: `docs/EVENT-SPEC.md` and the official rulebook.
