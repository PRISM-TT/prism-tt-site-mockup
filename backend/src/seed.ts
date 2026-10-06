import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { z } from "zod";
import type { Database } from "./db";
import { hashPassword } from "./security";
import { REGISTRATION_PATTERN } from "../../shared/registration";

const prefix = /^TEST-[a-f0-9]{8}-\d{3}$/;
export const seedManifestSchema = z.object({
  version: z.literal(1),
  password: z.string().min(12),
  teams: z
    .array(
      z.object({ id: z.string().regex(prefix), name: z.string().nullable() }),
    )
    .min(1),
  people: z
    .array(
      z.object({
        id: z.uuid(),
        // Legacy manifests remain readable for explicit conversion and cleanup.
        registrationNumber: z
          .string()
          .regex(
            new RegExp(
              `(?:${prefix.source})|(?:${REGISTRATION_PATTERN.source})`,
            ),
          ),
        name: z.string().startsWith("[TEST] "),
        email: z.string().endsWith("@example.test"),
        teamId: z.string().regex(prefix),
        slot: z.number().int().min(1).max(5),
        isLeader: z.boolean(),
      }),
    )
    .length(100),
});
export type SeedManifest = z.infer<typeof seedManifestSchema>;

export function seedMarkdown(manifest: SeedManifest): string {
  const cell = (value: unknown) =>
    String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
  const row = (values: unknown[]) => `| ${values.map(cell).join(" | ")} |`;
  const teams = new Map(manifest.teams.map((t) => [t.id, t]));
  return [
    "# Triad Tactics — Temporary Test Users",
    "",
    `${manifest.people.length} synthetic participants across ${manifest.teams.length} teams. Names and teams are marked as test data; emails use the reserved example.test domain.`,
    "",
    "## Sign-in",
    "",
    "Use the full 12-digit registration number at `/sign-in`. The first two digits are the year code; the last six are unique within that year. These are synthetic registrations for testing.",
    "",
    `**Initial password for every account:** \`${manifest.password}\``,
    "",
    "All accounts were seeded as verified. Passwords and public usernames may have changed during testing; this document records the seed identities and initial password. OTP delivery and password reset require a configured delivery adapter.",
    "",
    "## Complete participant roster",
    "",
    row([
      "#",
      "Registration number",
      "Year code",
      "Unique suffix",
      "Imported test name",
      "Email",
      "User ID",
      "Team ID",
      "Initial team name",
      "Slot",
      "Role",
    ]),
    row(Array(11).fill("---")),
    ...manifest.people.map((p, i) =>
      row([
        i + 1,
        p.registrationNumber,
        p.registrationNumber.slice(0, 2),
        p.registrationNumber.slice(-6),
        p.name,
        p.email,
        p.id,
        p.teamId,
        teams.get(p.teamId)?.name ?? "Unset — display team ID",
        p.slot,
        p.isLeader ? "Leader" : "Member",
      ]),
    ),
    "",
    "## Teams",
    "",
    "Team names below reflect the seed; participants may have named initially unnamed teams since then.",
    "",
    row([
      "Team ID",
      "Initial team name",
      "Members",
      "Leader registration number",
    ]),
    row(Array(4).fill("---")),
    ...manifest.teams.map((t) => {
      const people = manifest.people.filter((p) => p.teamId === t.id);
      return row([
        t.id,
        t.name ?? "Unset — leader may name once",
        people.length,
        people.find((p) => p.isLeader)?.registrationNumber,
      ]);
    }),
    "",
    "## Cleanup",
    "",
    "```bash",
    "cd backend",
    "bun run seed:cleanup",
    "```",
    "",
    "Keep participants.json until cleanup completes. This ignored local Markdown reference remains after cleanup; its accounts will no longer exist.",
    "",
  ].join("\n");
}

/** Synthetic identities only. No dependency on the real Techfest export. */
export function createSeed(): SeedManifest {
  const batch = randomBytes(4).toString("hex");
  const password = `Test-${randomBytes(12).toString("base64url")}!`;
  const first = [
    "Alex",
    "Sam",
    "Morgan",
    "Casey",
    "Jordan",
    "Taylor",
    "Robin",
    "Riley",
    "Jamie",
    "Avery",
  ];
  const last = [
    "Stone",
    "Reed",
    "Brooks",
    "Lane",
    "Fox",
    "Wells",
    "Park",
    "River",
    "Gray",
    "Quinn",
  ];
  const teams: SeedManifest["teams"] = [],
    people: SeedManifest["people"] = [];
  // First team has a leader and four members; the rest include every roster size.
  const sizes = [5, 1, 2, 3, 4];
  while (people.length < 100) {
    const size = Math.min(
      sizes[teams.length] ?? randomInt(1, 6),
      100 - people.length,
    );
    const id = `TEST-${batch}-${String(teams.length + 1).padStart(3, "0")}`;
    const leader = teams.length === 0 ? 1 : randomInt(1, size + 1);
    teams.push({
      id,
      name: teams.length % 2 === 0 ? null : `[TEST] Squad ${teams.length + 1}`,
    });
    for (let slot = 1; slot <= size; slot++) {
      const registrationNumber = `259999${String(people.length + 1).padStart(6, "0")}`;
      people.push({
        id: randomUUID(),
        registrationNumber,
        name: `[TEST] ${first[randomInt(first.length)]} ${last[randomInt(last.length)]}`,
        email: `test-${batch}-${people.length + 1}@example.test`,
        teamId: id,
        slot,
        isLeader: slot === leader,
      });
    }
  }
  return { version: 1, password, teams, people };
}

export async function insertSeed(db: Database, manifest: SeedManifest) {
  // Unique Argon2 salts per participant, bounded to avoid exhausting memory.
  const people: (SeedManifest["people"][number] & { passwordHash: string })[] =
    [];
  for (let i = 0; i < manifest.people.length; i += 4) {
    people.push(
      ...(await Promise.all(
        manifest.people.slice(i, i + 4).map(async (p) => ({
          ...p,
          passwordHash: await hashPassword(manifest.password),
        })),
      )),
    );
  }
  await db.transaction(async (c) => {
    // Plain inserts fail on any collision: existing accounts are never overwritten.
    await c.query(
      `insert into triad.teams(id,name)
      select id,name from jsonb_to_recordset($1::jsonb) as t(id text,name text)`,
      [JSON.stringify(manifest.teams)],
    );
    await c.query(
      `insert into triad.users(id,registration_number,name,email,password_hash,is_verified)
      select id,"registrationNumber",name,email,"passwordHash",true
      from jsonb_to_recordset($1::jsonb) as p(id uuid,"registrationNumber" text,name text,email text,"passwordHash" text)`,
      [JSON.stringify(people)],
    );
    await c.query(
      `insert into triad.team_members(user_id,team_id,slot,is_leader)
      select id,"teamId",slot,"isLeader"
      from jsonb_to_recordset($1::jsonb) as p(id uuid,"teamId" text,slot smallint,"isLeader" boolean)`,
      [JSON.stringify(people)],
    );
  });
}

/** Update only manifest-owned synthetic accounts; credentials and IDs stay intact. */
export async function convertSeedRegistrationNumbers(
  db: Database,
  manifest: SeedManifest,
) {
  const updated = structuredClone(manifest);
  updated.people.forEach((p, index) => {
    p.registrationNumber = `259999${String(index + 1).padStart(6, "0")}`;
  });
  await db.transaction(async (c) => {
    const { rows } = await c.query(
      "select id,registration_number,email from triad.users where id=any($1::uuid[]) order by id for update",
      [manifest.people.map((p) => p.id)],
    );
    if (
      rows.length !== manifest.people.length ||
      rows.some(
        (u) =>
          !manifest.people.some(
            (p) =>
              p.id === u.id &&
              p.email === u.email &&
              (p.registrationNumber === u.registration_number ||
                updated.people.find((next) => next.id === p.id)
                  ?.registrationNumber === u.registration_number),
          ),
      )
    )
      throw new Error(
        "Seed identities differ from the manifest; refusing registration conversion.",
      );
    await c.query(
      `update triad.users u set registration_number=p."registrationNumber"
      from jsonb_to_recordset($1::jsonb) as p(id uuid,"registrationNumber" text)
      where u.id=p.id`,
      [JSON.stringify(updated.people)],
    );
  });
  return updated;
}

/** Exact UUIDs plus identity checks; no prefix-based deletion or truncation. */
export async function cleanupSeed(db: Database, manifest: SeedManifest) {
  const userIds = manifest.people.map((p) => p.id),
    teamIds = manifest.teams.map((t) => t.id);
  return db.transaction(async (c) => {
    await c.query(
      "select id from triad.teams where id=any($1::text[]) order by id for update",
      [teamIds],
    );
    const { rows: users } = await c.query(
      "select id,registration_number,email from triad.users where id=any($1::uuid[]) order by id for update",
      [userIds],
    );
    for (const u of users) {
      const original = manifest.people.find((p) => p.id === u.id)!;
      if (
        u.registration_number !== original.registrationNumber ||
        u.email !== original.email
      )
        throw new Error(
          "Test identity changed; refusing cleanup. Review the manifest and database first.",
        );
    }
    const { rows: roster } = await c.query(
      "select user_id,team_id from triad.team_members where team_id=any($1::text[]) or user_id=any($2::uuid[])",
      [teamIds, userIds],
    );
    if (
      roster.some(
        (m) =>
          !manifest.people.some(
            (p) => p.id === m.user_id && p.teamId === m.team_id,
          ),
      )
    )
      throw new Error(
        "Test roster contains unrelated membership; refusing cleanup.",
      );
    // A missing seed UUID paired with an existing team is a collision, not ownership.
    const { rows: existingTeams } = await c.query(
      "select id from triad.teams where id=any($1::text[])",
      [teamIds],
    );
    if (existingTeams.some((t) => !roster.some((m) => m.team_id === t.id)))
      throw new Error(
        "Cannot establish ownership of a test team; refusing cleanup.",
      );
    for (const table of ["sessions", "password_grants", "otp_challenges"])
      await c.query(
        `delete from triad.${table} where user_id=any($1::uuid[])`,
        [userIds],
      );
    await c.query(
      "delete from triad.team_members where user_id=any($1::uuid[])",
      [userIds],
    );
    await c.query("delete from triad.teams where id=any($1::text[])", [
      teamIds,
    ]);
    await c.query("delete from triad.users where id=any($1::uuid[])", [
      userIds,
    ]);
    return { participants: users.length, teams: existingTeams.length };
  });
}
