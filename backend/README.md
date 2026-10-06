# Triad Tactics Express API

Express 5, TypeScript and Bun; PostgreSQL is used only by Express. There are no Next.js API routes or Supabase Auth dependencies.

## Setup

```sh
bun install --cwd backend
cp backend/.env.example backend/.env
```

Set the two database connections, the exact frontend origin and a random `TOKEN_SECRET` of at least 32 characters. Start commands from `backend/` so Bun loads its `.env`. Keep the migration connection separate from the application login. Neither belongs in a `NEXT_PUBLIC_` variable.

```sh
cd backend
bun run migrate
bun run start
```

Migrations are additive and versioned, use checksums and an advisory lock, and run only when explicitly invoked. Review migrations before applying them to a real database. The initial application migration has now been applied to the configured Supabase database. No real participants have been imported. Destructive migrations require approval.

The administrator must grant the `triad_runtime` role to the chosen runtime login after the migration:

```sql
grant triad_runtime to your_runtime_login;
```

`your_runtime_login` is a placeholder for an organizer-provisioned login, not a created account. The application pool explicitly sets that role before a new connection can run application SQL; it does not rely on startup options forwarded by a pooler. It has no schema ownership, superuser privileges or RLS bypass. Private tables and invoker functions live in `triad`; migration history lives in `triad_migrations`. No managed `auth`, `storage`, or `public` schema is changed. Keep `triad` out of Supabase's exposed Data API schemas. RLS grants broad access exclusively to the Express role; authorization is enforced by Express, not by Supabase identity claims.

The current local `backend/.env` is configured for Supabase's session pooler on port 5432. `DATABASE_URL` uses the restricted `triad_app` login; `MIGRATION_DATABASE_URL` retains the administrator connection. Keep both private. Do not overwrite this file with the localhost placeholders in `.env.example`.

For Supabase connections, use certificate-verified TLS: add `sslmode=verify-full` and `sslrootcert=<absolute path to backend/certs/supabase-root-2021.crt>` to each connection URL. The bundled public certificate comes from [Supabase's certificate download](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt); see the [official SSL documentation](https://supabase.com/docs/guides/platform/ssl-enforcement). Certificate verification remains enabled. Use session pooling (5432) or a direct connection for this backend and its session-level migration locks; transaction pooling (6543) does not preserve session state.

For local frontend integration, set `NEXT_PUBLIC_API_ORIGIN=http://localhost:4000` in the frontend environment before starting/building Next.js. The API origin must include only scheme, hostname and optional port. Use the same hostname for frontend and backend in development. Production requires HTTPS. For genuinely cross-site deployments, set `COOKIE_SAME_SITE=none`; Secure cookies and exact-origin checks still apply. Browsers that block third-party cookies require a same-site deployment. Proxy trust is deliberately disabled; configure only known proxy addresses when deploying behind a reverse proxy.

## Delivery and registration import

The production email adapter is unconfigured. With `OTP_DELIVERY_MODE=unconfigured`, **all OTP requests return 503**. The current development environment uses the explicitly requested dummy mode below. Login is functional for activated imported accounts, but activation and reset cannot complete without delivery. Implement `Delivery` in `src/delivery.ts` for the selected provider, including retries and bounded delivery behavior, then inject it in `src/server.ts`. No codes are logged or exposed in production. The dummy adapter is development-only; isolated tests also use memory delivery adapters.

The actual Techfest export is not available. Map and review that export before invoking the organizer command. The internal normalized format is an array of complete teams:

```json
[
  {
    "id": "<Techfest team ID>",
    "members": [
      {
        "registrationNumber": "<unique registration number>",
        "name": "<participant name>",
        "email": "<imported email>",
        "isLeader": true
      }
    ]
  }
]
```

```sh
bun run import --normalized /path/to/reviewed-normalized.json
```

The command is for organizers and is never exposed as an HTTP endpoint. Validation requires unique registration numbers, distinct team IDs, one team per participant, 1–5 participants per team and exactly one leader. The whole batch is transactional. Repeat imports update names/emails while preserving user IDs, passwords, verification, sessions, usernames and team names. Existing roster and leadership changes are rejected until an organizer-reviewed membership policy is defined. A repeat import is not an account reset. Organizer import access can change private account email addresses and must be controlled accordingly.

## Development dummy OTP service

Set `OTP_DELIVERY_MODE=dummy` in `backend/.env` for the temporary test adapter. Every eligible activation and reset challenge uses **123456**; no email is sent. The UI and challenge response identify test mode, and readiness reports `emailDelivery: "dummy"`. Unknown or ineligible registrations still cannot verify. Challenge expiry, resend timing, attempt limits, purpose separation, single-use grants and reset session revocation remain enforced. Production configuration and adapter injection reject dummy mode. Return to `unconfigured` to disable it until a real email provider is installed.

Verified seeded accounts can use the forgot-password flow immediately. Activation requires an imported account without a password; this adapter does not erase existing passwords or bypass account eligibility.

Run `TRIAD_TEST_DUMMY_OTP=1 bun run test:browser` for the complete activation/reset browser flow with an isolated synthetic unactivated account and the same static OTP.

## Temporary test participants

From `backend/`, run `bun run seed` to add 100 synthetic, verified accounts with
random names across teams of 1–5 members. Every team has one leader; some names
are unset so initial naming can be tested. Imported test names are labeled `[TEST]`,
team IDs start with `TEST-`, registration numbers use the synthetic `259999` prefix followed by six digits, and emails use reserved `example.test`
addresses. These accounts share a generated test password with distinct Argon2id
hashes. The command prints leader/member credentials and saves the complete roster
and password in the ignored, private `backend/.seed/participants.json` file.

Seeded usernames remain unset; public rosters show anonymous participant labels until each person chooses a username. The seed bypasses activation only for these synthetic accounts. OTP delivery and password reset use the selected delivery mode. The development dummy adapter above enables local testing; production needs a real email provider. Use `bun run test:native` and `bun run test:browser` for those flows with
isolated test delivery. Seeding is disabled when `NODE_ENV=production`.

Run `bun run seed:cleanup` to remove exactly this batch, its sessions and password
challenges/grants, then delete its manifest. Cleanup checks recorded UUIDs and
identities and refuses changed or unrelated membership. Existing registrations
are preserved. Repeated seeding refuses to overwrite the manifest; clean up first.
Keep the manifest until cleanup completes, including after an interrupted seed. `bun run seed:registration-format` converts legacy test registrations to the 12-digit format while preserving IDs, passwords, usernames and teams, and refreshes `backend/.seed/test-users.md`. The original manifest is backed up locally before conversion.

## REST contract

All paths below are under `/api/v1`. The canonical TypeScript types are in `../shared/contracts.ts`.

| Method | Path                             | Request / response                                        |
| ------ | -------------------------------- | --------------------------------------------------------- |
| POST   | `/auth/activation/request-otp`   | `{registrationNumber}` → `Challenge`                      |
| POST   | `/auth/reset/request-otp`        | `{registrationNumber}` → `Challenge`                      |
| POST   | `/auth/:purpose/verify-otp`      | `{challengeId, otp}` → `PasswordGrant`                    |
| POST   | `/auth/:purpose/password`        | `{grant, password}` → 204                                 |
| POST   | `/sessions`                      | `{registrationNumber, password}` → `Participant` + cookie |
| PUT    | `/participants/current/username` | cookie + `{username}` → `Participant`                     |
| GET    | `/sessions/current`              | cookie → `Participant`                                    |
| DELETE | `/sessions/current`              | cookie → 204; revokes and clears session                  |
| GET    | `/teams?cursor=<last ID>`        | `{teams, nextCursor}`; at most 50 teams                   |
| GET    | `/teams/:id`                     | public `Team`                                             |
| GET    | `/my-team`                       | cookie → `AssignedTeam`                                   |
| PUT    | `/my-team/name`                  | cookie + `{name}` → `AssignedTeam`                        |
| GET    | `/event`                         | `EventWindow` including server time                       |

`purpose` is `activation` or `reset`. Mutations require JSON and the configured `Origin`, including organizer-written API clients. CORS allows credentialed requests only from that origin. Authentication request responses have the same shape for known, unknown and ineligible registrations. Recipient-specific delivery latency does not delay the response. Failed delivery invalidates the challenge without revealing account existence. Login failures use the same response and password-hash verification path for unknown accounts. Validation failures include field messages. All responses use `Cache-Control: no-store`. Public rosters contain only participant IDs, public display names and leadership; no imported real names, emails, registration numbers, passwords or verification flags. The public member `name` field contains a username or an anonymous `Participant <slot>` label. Only the signed-in participant response includes their own imported name and nullable username.

Implementation defaults (site security policies, not competition rules): 10-minute OTP and grant expiry, 60-second resend delay, five incorrect attempts per challenge, 12-hour cookie sessions, 12–128 character passwords, and 2–60 character trimmed team names without control characters. OTPs and bearer tokens use secret-key HMAC representations; passwords use Argon2id. OTP/grant consumption and initial naming are transactional. Reset revokes sessions and outstanding challenges/grants. A new challenge invalidates previous authorization of the same purpose. Verified leaders can name an absent team once; renaming is also blocked by a database trigger.

`EVENT_START` and `EVENT_END` must both be valid and ordered, or both absent. The example contains the organizer-confirmed October 14–15 event window. Missing values produce null timestamps and `EVENT TIME TBA` in the frontend. `/health/live` checks the process; `/health/ready` checks database access and reports delivery configuration. Shutdown stops accepting requests, closes the pool and has a 10-second deadline. Before production, schedule expiry cleanup for OTPs, grants and sessions and configure the selected delivery provider. Expired records cannot authorize requests even before cleanup.

## Registration numbers

Registration numbers are stored as strings and must contain exactly 12 digits, for example `251090050450`. The first two digits are the year code and the last six digits must be unique within that year; the middle four digits have no interpretation in this application. Both the full number and the year/suffix pair are unique in PostgreSQL. Login always requires the complete number. Forms use numeric keyboard hints without converting IDs to numbers, so leading zeroes are preserved. Express and organizer import validation enforce the same format. Migration `003_registration_format.sql` validates existing rows and adds the year/suffix unique index; invalid existing imports stop it instead of being silently altered.

## Public usernames

Verified participants can set a username from `/my-team` once. The Express endpoint trims and lowercases input and accepts 3–24 ASCII letters, digits or underscores. PostgreSQL enforces the format, unique usernames and a trigger that rejects later changes or clearing. Atomic setup and uniqueness constraints resolve concurrent attempts safely; conflicts return actionable 409 errors. Neither real names nor registration numbers are used as public fallbacks. Repeat imports and password resets preserve usernames. Migration `002_usernames.sql` adds the nullable column without changing existing account data or managed Supabase schemas.

## Verification

```sh
bun run typecheck
bun run test
bun run test:native
bun run test:browser
```

The default tests run real PostgreSQL in WASM (PGlite) with serialized database access. `test:native` creates a separate temporary native PostgreSQL cluster in `/tmp`, runs the same suite with a connection pool, then removes that test cluster. It never reads `DATABASE_URL`. Native tests cover independent concurrent requests; Linux binaries require the installed package's symlink setup script. Other platforms may need to trust their matching `@embedded-postgres` package.

The browser check starts a temporary Next.js development preview on port 3100 with a separate `.next-browser-test` output directory and a test-only Express API on 4100 with synthetic registrations and a memory delivery adapter. Install a browser with `bunx playwright install chromium` from `backend/`, or set `TRIAD_CHROMIUM` to a Playwright-compatible Chromium executable. The session checks used a browser downloaded into `/tmp`. Screenshots go to `/tmp/triad-browser-review`. It verifies activation, password confirmation, sign-in, team naming, username setup and public-name privacy, reset, expired sessions, unavailable states, focus, resend delay and 320/390/1440px layouts. No production email is simulated by the real server.

Submissions, evaluation, leaderboards and organizer web pages remain deferred.
