import { z } from "zod";
import type { Database } from "./db";
import {
  REGISTRATION_PATTERN,
  REGISTRATION_MESSAGE,
} from "../../shared/registration";
const member = z
  .object({
    registrationNumber: z
      .string()
      .trim()
      .regex(REGISTRATION_PATTERN, REGISTRATION_MESSAGE),
    name: z.string().trim().min(1).max(200),
    email: z.email().max(320),
    isLeader: z.boolean(),
  })
  .strict();
/** Internal normalized format, NOT a claim about Techfest's export format. */
export const importSchema = z
  .array(
    z
      .object({
        id: z.string().trim().min(1).max(100),
        members: z.array(member).min(1).max(5),
      })
      .strict(),
  )
  .min(1)
  .max(10000)
  .superRefine((teams, ctx) => {
    const ids = new Set<string>(),
      numbers = new Set<string>(),
      suffixes = new Set<string>();
    teams.forEach((team, i) => {
      if (ids.has(team.id))
        ctx.addIssue({
          code: "custom",
          path: [i, "id"],
          message: "Duplicate team ID",
        });
      ids.add(team.id);
      if (team.members.filter((m) => m.isLeader).length !== 1)
        ctx.addIssue({
          code: "custom",
          path: [i, "members"],
          message: "Exactly one leader is required",
        });
      team.members.forEach((m, j) => {
        if (numbers.has(m.registrationNumber))
          ctx.addIssue({
            code: "custom",
            path: [i, "members", j, "registrationNumber"],
            message: "Duplicate registration or multi-team membership",
          });
        numbers.add(m.registrationNumber);
        const suffix = `${m.registrationNumber.slice(0, 2)}:${m.registrationNumber.slice(-6)}`;
        if (suffixes.has(suffix))
          ctx.addIssue({
            code: "custom",
            path: [i, "members", j, "registrationNumber"],
            message:
              "The last six registration digits must be unique within each year",
          });
        suffixes.add(suffix);
      });
    });
  });
export async function importRegistrations(db: Database, input: unknown) {
  const teams = importSchema.parse(input);
  return db.transaction(async (c) => {
    await c.query(
      "select pg_advisory_xact_lock(hashtextextended('triad:import',0))",
    );
    for (const team of [...teams].sort((a, b) => a.id.localeCompare(b.id))) {
      await c.query(
        "insert into triad.teams(id) values($1) on conflict(id) do nothing",
        [team.id],
      );
      await c.query("select id from triad.teams where id=$1 for update", [
        team.id,
      ]);
      const { rows: previous } = await c.query(
        "select u.registration_number,m.is_leader from triad.team_members m join triad.users u on u.id=m.user_id where m.team_id=$1",
        [team.id],
      );
      if (
        previous.length &&
        (previous.length !== team.members.length ||
          previous.some(
            (p) =>
              !team.members.some(
                (m) =>
                  m.registrationNumber === p.registration_number &&
                  m.isLeader === p.is_leader,
              ),
          ))
      )
        throw new Error(
          "Imported membership changes require an organizer-reviewed policy; repeated imports must preserve the roster.",
        );
      for (const [index, m] of team.members.entries()) {
        const {
          rows: [u],
        } = await c.query(
          "insert into triad.users(registration_number,name,email) values($1,$2,$3) on conflict(registration_number) do update set name=excluded.name,email=excluded.email returning id",
          [m.registrationNumber, m.name, m.email],
        );
        const {
          rows: [existing],
        } = await c.query(
          "select team_id from triad.team_members where user_id=$1",
          [u.id],
        );
        if (existing && existing.team_id !== team.id)
          throw new Error("Participant already belongs to another team");
        if (!existing)
          await c.query(
            "insert into triad.team_members(user_id,team_id,slot,is_leader) values($1,$2,$3,$4)",
            [u.id, team.id, index + 1, m.isLeader],
          );
      }
    }
    return {
      teams: teams.length,
      participants: teams.reduce((n, t) => n + t.members.length, 0),
    };
  });
}
