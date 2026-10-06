import { expect, test } from "bun:test";
import { testDatabase } from "./database";
import { importRegistrations } from "../src/import";
import {
  cleanupSeed,
  convertSeedRegistrationNumbers,
  createSeed,
  insertSeed,
  seedManifestSchema,
} from "../src/seed";

test("100 test accounts, valid mixed rosters, and cleanup preserve unrelated registrations", async () => {
  const { db } = await testDatabase();
  try {
    await importRegistrations(db, [
      {
        id: "unrelated-team",
        members: [
          {
            registrationNumber: "251090123456",
            name: "Existing participant",
            email: "existing@example.test",
            isLeader: true,
          },
        ],
      },
    ]);
    let seed = seedManifestSchema.parse(createSeed());
    seed.people.forEach((p, i) => {
      p.registrationNumber = `258888${String(i + 101).padStart(6, "0")}`;
    });
    await insertSeed(db, seed);
    const { rows: users } = await db.query(
      "select * from triad.users where id=any($1::uuid[])",
      [seed.people.map((p) => p.id)],
    );
    expect(users).toHaveLength(100);
    expect(
      users.every((u) => u.is_verified && u.name.startsWith("[TEST] ")),
    ).toBe(true);
    expect(new Set(users.map((u) => u.password_hash)).size).toBe(100);
    expect(
      await Bun.password.verify(seed.password, users[0]!.password_hash),
    ).toBe(true);
    const { rows: rosters } = await db.query(
      "select team_id,count(*)::int as size,count(*) filter(where is_leader)::int as leaders from triad.team_members where team_id=any($1::text[]) group by team_id",
      [seed.teams.map((t) => t.id)],
    );
    expect(new Set(rosters.map((t) => t.size))).toEqual(
      new Set([1, 2, 3, 4, 5]),
    );
    expect(rosters.every((t) => t.leaders === 1)).toBe(true);
    // Cleanup must revoke sessions and grants too, without relying on cascading FKs.
    await db.query(
      "insert into triad.sessions(token_hash,user_id,expires_at) values('seed-session',$1,now()+interval '1 hour')",
      [seed.people[0]!.id],
    );
    await db.query(
      "insert into triad.password_grants(token_hash,user_id,purpose,expires_at) values('seed-grant',$1,'reset',now()+interval '1 hour')",
      [seed.people[0]!.id],
    );
    await db.query(
      "update triad.users set username='seed_preserved' where id=$1",
      [seed.people[0]!.id],
    );
    seed = await convertSeedRegistrationNumbers(db, seed);
    expect(seed.people[0]!.registrationNumber).toBe("259999000001");
    const { rows: converted } = await db.query(
      "select id,registration_number,password_hash,username,is_verified from triad.users where id=any($1::uuid[])",
      [seed.people.map((p) => p.id)],
    );
    expect(
      converted.every(
        (u) =>
          u.password_hash ===
            users.find((before) => before.id === u.id)?.password_hash &&
          u.is_verified,
      ),
    ).toBe(true);
    expect(converted.find((u) => u.id === seed.people[0]!.id)?.username).toBe(
      "seed_preserved",
    );
    expect((await db.query("select * from triad.sessions")).rows).toHaveLength(
      1,
    );
    expect(
      (await db.query("select * from triad.password_grants")).rows,
    ).toHaveLength(1);
    expect(await convertSeedRegistrationNumbers(db, seed)).toEqual(seed);
    const altered = structuredClone(seed);
    altered.people[0]!.email = "changed@example.test";
    await expect(convertSeedRegistrationNumbers(db, altered)).rejects.toThrow(
      "Seed identities differ",
    );
    await expect(cleanupSeed(db, altered)).rejects.toThrow(
      "Test identity changed",
    );
    const result = await cleanupSeed(db, seed);
    expect(result).toEqual({ participants: 100, teams: seed.teams.length });
    expect(
      (await db.query("select registration_number from triad.users")).rows,
    ).toEqual([{ registration_number: "251090123456" }]);
    expect((await db.query("select id from triad.teams")).rows).toEqual([
      { id: "unrelated-team" },
    ]);
    expect((await db.query("select * from triad.sessions")).rows).toHaveLength(
      0,
    );
    expect(
      (await db.query("select * from triad.password_grants")).rows,
    ).toHaveLength(0);
    expect(await cleanupSeed(db, seed)).toEqual({ participants: 0, teams: 0 });
  } finally {
    await db.close();
  }
}, 120000);
