import { beforeAll, beforeEach, afterAll, expect, test } from "bun:test";
import { testDatabase, type TestAdmin } from "./database";
import { importRegistrations } from "../src/import";
import { createApp } from "../src/app";
import { loadConfig } from "../src/config";
import type { Database } from "../src/db";
import type { Purpose } from "../../shared/contracts";
import { dummyDelivery, DUMMY_OTP } from "../src/delivery";
import type { Server } from "node:http";
let db: Database, pg: TestAdmin, server: Server, base: string;
const messages: { email: string; code: string; purpose: Purpose }[] = [];
const config = loadConfig({
  DATABASE_URL: "postgresql://unused/triad_test",
  FRONTEND_ORIGIN: "http://localhost:3000",
  TOKEN_SECRET: "test-secret-isolated-not-for-production",
  NODE_ENV: "test",
  EVENT_START: "2026-10-14T13:00:00+05:30",
  EVENT_END: "2026-10-15T13:00:00+05:30",
});
const roster = [
  {
    id: "TECH-1",
    members: [
      {
        registrationNumber: "251090050450",
        name: "Leader fixture",
        email: "leader@example.test",
        isLeader: true,
      },
      {
        registrationNumber: "251090050451",
        name: "Member fixture",
        email: "member@example.test",
        isLeader: false,
      },
    ],
  },
  {
    id: "TECH-2",
    members: [
      {
        registrationNumber: "251090050452",
        name: "Leader fixture",
        email: "other@example.test",
        isLeader: true,
      },
    ],
  },
];
async function call(
  path: string,
  body?: unknown,
  cookie?: string,
  method?: string,
  origin = config.FRONTEND_ORIGIN,
) {
  return fetch(`${base}/api/v1${path}`, {
    method: method ?? (body === undefined ? "GET" : "POST"),
    headers: {
      Origin: origin,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
async function request(purpose: Purpose, number = "251090050450") {
  const response = await call(`/auth/${purpose}/request-otp`, {
    registrationNumber: number,
  });
  expect(response.status).toBe(200);
  return response.json();
}
async function verify(purpose: Purpose, challengeId: string, otp: string) {
  return call(`/auth/${purpose}/verify-otp`, { challengeId, otp });
}
async function activate(
  number = "251090050450",
  password = "long-test-password-123",
) {
  const ch = await request("activation", number);
  const result = await verify(
    "activation",
    ch.challengeId,
    messages.at(-1)!.code,
  );
  expect(result.status).toBe(200);
  const g = await result.json();
  expect(
    (await call("/auth/activation/password", { grant: g.grant, password }))
      .status,
  ).toBe(204);
}
async function login(
  number = "251090050450",
  password = "long-test-password-123",
) {
  const res = await call("/sessions", { registrationNumber: number, password });
  expect(res.status).toBe(200);
  const cookie = res.headers.get("set-cookie")!;
  expect(cookie).toContain("HttpOnly");
  expect(cookie).toContain("SameSite=Lax");
  return cookie.split(";")[0];
}
beforeAll(async () => {
  ({ db, pg } = await testDatabase());
}, 30000);
beforeEach(async () => {
  await pg.exec(
    "reset role; truncate triad.sessions,triad.password_grants,triad.otp_challenges,triad.team_members,triad.teams,triad.users cascade; set role triad_runtime;",
  );
  messages.length = 0;
  await importRegistrations(db, roster);
  if (server) {
    server.closeAllConnections();
    await new Promise<void>((r) => server.close(() => r()));
  }
  server = createApp(config, db, {
    available: true,
    send: async (m) => {
      messages.push(m);
    },
  }).listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
afterAll(async () => {
  server?.closeAllConnections();
  if (server) await new Promise<void>((r) => server.close(() => r()));
  await db?.close();
});

test("full activation → login → assigned team → naming → reset and revocation", async () => {
  await activate();
  const cookie = await login();
  const me = await (await call("/sessions/current", undefined, cookie)).json();
  expect(me.registrationNumber).toBe("251090050450");
  expect(me.username).toBeNull();
  expect(
    (
      await call(
        "/participants/current/username",
        { username: "reset_survivor" },
        cookie,
        "PUT",
      )
    ).status,
  ).toBe(200);
  const team = await (await call("/my-team", undefined, cookie)).json();
  expect(team.id).toBe("TECH-1");
  expect(team.name).toBeNull();
  expect(team.canName).toBe(true);
  const named = await call(
    "/my-team/name",
    { name: "Team fixture" },
    cookie,
    "PUT",
  );
  expect(named.status).toBe(200);
  expect((await named.json()).name).toBe("Team fixture");
  expect(
    (await call("/my-team/name", { name: "Rename" }, cookie, "PUT")).status,
  ).toBe(409);
  const ch = await request("reset");
  const result = await verify("reset", ch.challengeId, messages.at(-1)!.code);
  const grant = await result.json();
  expect(
    (
      await call("/auth/reset/password", {
        grant: grant.grant,
        password: "new-long-password-123",
      })
    ).status,
  ).toBe(204);
  expect((await call("/sessions/current", undefined, cookie)).status).toBe(401);
  expect(
    (
      await call("/sessions", {
        registrationNumber: "251090050450",
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(401);
  const next = await login("251090050450", "new-long-password-123");
  expect(
    (await (await call("/sessions/current", undefined, next)).json()).username,
  ).toBe("reset_survivor");
  expect((await call("/sessions/current", {}, next, "DELETE")).status).toBe(
    204,
  );
  expect((await call("/sessions/current", undefined, next)).status).toBe(401);
});

test("registration numbers require 12 digits and remain text including leading zeroes", async () => {
  const invalid = [
    "123456",
    "25109005045",
    "2510900504501",
    "25109005A450",
    "251090 50450",
    "25109005045\n",
  ];
  for (const registrationNumber of invalid) {
    for (const path of [
      "/sessions",
      "/auth/activation/request-otp",
      "/auth/reset/request-otp",
    ]) {
      const response = await call(
        path,
        path === "/sessions"
          ? { registrationNumber, password: "irrelevant" }
          : { registrationNumber },
      );
      expect(response.status).toBe(400);
      expect(
        (await response.json()).error.fields.registrationNumber,
      ).toBeTruthy();
    }
    await expect(
      importRegistrations(db, [
        {
          id: "INVALID-REG",
          members: [{ ...roster[0]!.members[0]!, registrationNumber }],
        },
      ]),
    ).rejects.toThrow("12-digit");
    await expect(
      db.query(
        "insert into triad.users(registration_number,name,email) values($1,'Test','test@example.test')",
        [registrationNumber],
      ),
    ).rejects.toThrow();
  }
  expect(
    (
      await call("/sessions", {
        registrationNumber: 251090050450,
        password: "irrelevant",
      })
    ).status,
  ).toBe(400);
  const registrationNumber = "001090000045";
  await importRegistrations(db, [
    {
      id: "LEADING-ZERO",
      members: [{ ...roster[0]!.members[0]!, registrationNumber }],
    },
  ]);
  await activate(registrationNumber);
  const cookie = await login(registrationNumber);
  expect(
    (await (await call("/sessions/current", undefined, cookie)).json())
      .registrationNumber,
  ).toBe(registrationNumber);
  await expect(
    importRegistrations(db, [
      {
        id: "DUPLICATE-SUFFIX",
        members: [
          { ...roster[0]!.members[0]!, registrationNumber: "252090050450" },
        ],
      },
    ]),
  ).rejects.toThrow();
  await expect(
    importRegistrations(db, [
      {
        id: "DUPLICATE-BATCH",
        members: [
          { ...roster[0]!.members[0]!, registrationNumber: "271090050480" },
          { ...roster[0]!.members[1]!, registrationNumber: "272090050480" },
        ],
      },
    ]),
  ).rejects.toThrow("last six");
  const nextYear = await importRegistrations(db, [
    {
      id: "DIFFERENT-YEAR",
      members: [
        { ...roster[0]!.members[0]!, registrationNumber: "261090050450" },
      ],
    },
  ]);
  expect(nextYear.participants).toBe(1);
  const concurrent = await Promise.allSettled([
    db.query(
      "insert into triad.users(registration_number,name,email) values('251090333333','Test','a@example.test')",
    ),
    db.query(
      "insert into triad.users(registration_number,name,email) values('252090333333','Test','b@example.test')",
    ),
  ]);
  expect(concurrent.filter((r) => r.status === "fulfilled")).toHaveLength(1);
});

test("unknown accounts get the same challenge shape and no delivery; login does not enumerate", async () => {
  const known = await request("activation");
  const count = messages.length;
  const unknown = await request("activation", "251090999999");
  expect(messages.length).toBe(count);
  expect(Object.keys(known)).toEqual(Object.keys(unknown));
  expect(known.message).toBe(unknown.message);
  const a = await call("/sessions", {
    registrationNumber: "251090050450",
    password: "wrong",
  });
  const b = await call("/sessions", {
    registrationNumber: "251090999999",
    password: "wrong",
  });
  expect(a.status).toBe(401);
  expect(await a.json()).toEqual(await b.json());
  expect(
    (await verify("activation", unknown.challengeId, "000000")).status,
  ).toBe(400);
});

test("invalid attempts persist, verification is limited, and purposes are separated", async () => {
  const ch = await request("activation");
  const code = messages.at(-1)!.code;
  expect((await verify("reset", ch.challengeId, code)).status).toBe(400);
  for (let i = 0; i < 5; i++)
    expect(
      (
        await verify(
          "activation",
          ch.challengeId,
          code === "000000" ? "000001" : "000000",
        )
      ).status,
    ).toBe(400);
  expect((await verify("activation", ch.challengeId, code)).status).toBe(400);
  const {
    rows: [row],
  } = await db.query("select attempts from triad.otp_challenges where id=$1", [
    ch.challengeId,
  ]);
  expect(row.attempts).toBe(5);
  const {
    rows: [u],
  } = await db.query(
    "select is_verified from triad.users where registration_number='251090050450'",
  );
  expect(u.is_verified).toBe(false);
});

test("challenge and grant expiry, OTP reuse, and single-use password grants", async () => {
  const ch = await request("activation");
  const code = messages.at(-1)!.code;
  await db.query(
    "update triad.otp_challenges set expires_at=now()-interval '1 second' where id=$1",
    [ch.challengeId],
  );
  expect((await verify("activation", ch.challengeId, code)).status).toBe(400);
  await db.query(
    "update triad.otp_challenges set expires_at=now()+interval '1 minute' where id=$1",
    [ch.challengeId],
  );
  const valid = await verify("activation", ch.challengeId, code);
  expect(valid.status).toBe(200);
  const grant = await valid.json();
  expect((await verify("activation", ch.challengeId, code)).status).toBe(400);
  expect(
    (
      await call("/auth/reset/password", {
        grant: grant.grant,
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(400);
  await db.query(
    "update triad.password_grants set expires_at=now()-interval '1 second'",
  );
  expect(
    (
      await call("/auth/activation/password", {
        grant: grant.grant,
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(400);
  await db.query(
    "update triad.password_grants set expires_at=now()+interval '1 minute'",
  );
  expect(
    (
      await call("/auth/activation/password", {
        grant: grant.grant,
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(204);
  expect(
    (
      await call("/auth/activation/password", {
        grant: grant.grant,
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(400);
});

test("resend timing and replacement invalidate previous challenge", async () => {
  const old = await request("activation");
  const oldCode = messages.at(-1)!.code;
  expect(Date.parse(old.resendAt) - Date.parse(old.serverTime)).toBe(60000);
  expect(
    (
      await call("/auth/activation/request-otp", {
        registrationNumber: "251090050450",
      })
    ).status,
  ).toBe(429);
  await db.query(
    "update triad.otp_challenges set resend_at=now()-interval '1 second'",
  );
  const next = await request("activation");
  expect((await verify("activation", old.challengeId, oldCode)).status).toBe(
    400,
  );
  expect(
    (await verify("activation", next.challengeId, messages.at(-1)!.code))
      .status,
  ).toBe(200);
});

test("public directory/profile exclude real names, emails, registration numbers and verification state", async () => {
  const res = await call("/teams");
  expect(res.headers.get("cache-control")).toBe("no-store");
  const list = await res.json();
  expect(list.teams.length).toBe(2);
  const profile = await (await call("/teams/TECH-1")).json();
  expect(Object.keys(profile).sort()).toEqual(["id", "members", "name"]);
  expect(Object.keys(profile.members[0]).sort()).toEqual([
    "id",
    "isLeader",
    "name",
  ]);
  const serialized = JSON.stringify(list);
  expect(serialized).not.toContain("Leader fixture");
  expect(serialized).not.toContain("Member fixture");
  expect(profile.members.map((m: { name: string }) => m.name)).toEqual([
    "Participant 1",
    "Participant 2",
  ]);
  for (const number of ["251090050450", "251090050451", "251090050452"])
    expect(serialized).not.toContain(number);
  expect(serialized).not.toContain("@");
  expect(serialized).not.toContain("password");
  expect(serialized).not.toContain("is_verified");
  expect((await call("/my-team")).status).toBe(401);
});

test("username setup validates fields, normalizes case, preserves imports and forbids changing or clearing", async () => {
  const endpoint = "/participants/current/username";
  expect(
    (await call(endpoint, { username: "public_handle" }, undefined, "PUT"))
      .status,
  ).toBe(401);
  await activate();
  const cookie = await login();
  for (const username of [
    "ab",
    "a".repeat(25),
    "has space",
    "@mention",
    "<script>",
    "ümlaut",
    "has\nnewline",
  ]) {
    const response = await call(endpoint, { username }, cookie, "PUT");
    expect(response.status).toBe(400);
    expect((await response.json()).error.fields.username).toBeTruthy();
  }
  expect(
    (
      await call(
        endpoint,
        { username: "valid_name", id: "other-user" },
        cookie,
        "PUT",
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await call(
        endpoint,
        { username: "valid_name" },
        cookie,
        "PUT",
        "https://other.example",
      )
    ).status,
  ).toBe(403);
  const response = await call(
    endpoint,
    { username: "  Public_Handle  " },
    cookie,
    "PUT",
  );
  expect(response.status).toBe(200);
  const participant = await response.json();
  expect(participant.username).toBe("public_handle");
  expect(participant.name).toBe("Leader fixture");
  expect((await (await call("/teams/TECH-1")).json()).members[0].name).toBe(
    "public_handle",
  );
  expect(
    (await (await call("/my-team", undefined, cookie)).json()).members[0].name,
  ).toBe("public_handle");
  await importRegistrations(db, roster);
  expect(
    (await (await call("/sessions/current", undefined, cookie)).json())
      .username,
  ).toBe("public_handle");
  expect(
    (await call(endpoint, { username: "another_handle" }, cookie, "PUT"))
      .status,
  ).toBe(409);
  await expect(
    db.query("update triad.users set username='another_handle' where id=$1", [
      participant.id,
    ]),
  ).rejects.toThrow("Usernames may only be set once");
  await expect(
    db.query("update triad.users set username=null where id=$1", [
      participant.id,
    ]),
  ).rejects.toThrow("Usernames may only be set once");
  await expect(
    db.query(
      "update triad.users set username='UPPERCASE' where registration_number='251090050451'",
    ),
  ).rejects.toThrow();
});

test("simultaneous username claims and simultaneous setup on one account each have exactly one winner", async () => {
  await activate();
  await activate("251090050451");
  const a = await login(),
    b = await login("251090050451");
  const endpoint = "/participants/current/username";
  const claims = await Promise.all([
    call(endpoint, { username: "Shared_Handle" }, a, "PUT"),
    call(endpoint, { username: "shared_handle" }, b, "PUT"),
  ]);
  expect(claims.map((r) => r.status).sort()).toEqual([200, 409]);
  const failure = await claims.find((r) => r.status === 409)!.json();
  expect(failure.error.code).toBe("USERNAME_TAKEN");
  expect(failure.error.fields.username).toBeTruthy();
  const unset = claims[0].status === 409 ? a : b;
  const setup = await Promise.all([
    call(endpoint, { username: "candidate_a" }, unset, "PUT"),
    call(endpoint, { username: "candidate_b" }, unset, "PUT"),
  ]);
  expect(setup.map((r) => r.status).sort()).toEqual([200, 409]);
  expect(
    (await (await call("/teams/TECH-1")).json()).members.every(
      (m: { name: string }) => !m.name.includes("fixture"),
    ),
  ).toBe(true);
});

test("member cannot name; competing naming operations produce exactly one winner", async () => {
  await activate("251090050451");
  const member = await login("251090050451");
  expect(
    (await call("/my-team/name", { name: "Unauthorized" }, member, "PUT"))
      .status,
  ).toBe(409);
  await activate();
  const leader = await login();
  const results = await Promise.all([
    call("/my-team/name", { name: "Candidate A" }, leader, "PUT"),
    call("/my-team/name", { name: "Candidate B" }, leader, "PUT"),
  ]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
  expect(
    (await (await call("/my-team", undefined, member)).json()).canName,
  ).toBe(false);
});

test("repeated imports preserve passwords, verification, IDs and team names; invalid imports roll back", async () => {
  await activate();
  const cookie = await login();
  await call("/my-team/name", { name: "Preserved" }, cookie, "PUT");
  const { rows: before } = await db.query(
    "select id,password_hash,is_verified from triad.users order by id",
  );
  await importRegistrations(db, roster);
  const { rows: after } = await db.query(
    "select id,password_hash,is_verified from triad.users order by id",
  );
  expect(after).toEqual(before);
  expect((await (await call("/teams/TECH-1")).json()).name).toBe("Preserved");
  expect((await call("/sessions/current", undefined, cookie)).status).toBe(200);
  for (const bad of [
    [{ ...roster[0], members: [] }],
    [{ ...roster[0], members: Array(6).fill(roster[0].members[0]) }],
    [
      {
        ...roster[0],
        members: roster[0].members.map((m) => ({ ...m, isLeader: false })),
      },
    ],
    [roster[0], { ...roster[1], members: [roster[0].members[0]] }],
  ])
    await expect(importRegistrations(db, bad)).rejects.toThrow();
  await expect(
    importRegistrations(db, [{ ...roster[0], id: "NEW-TEAM" }]),
  ).rejects.toThrow("already belongs");
  expect((await (await call("/teams")).json()).teams.length).toBe(2);
  await expect(
    importRegistrations(db, [
      { ...roster[0], members: [roster[0].members[0]] },
    ]),
  ).rejects.toThrow("membership changes");
});

test("database constraints reject oversize rosters, missing/duplicate leaders and multi-team membership", async () => {
  await expect(
    db.transaction(async (c) => {
      await c.query("insert into triad.teams(id) values('EMPTY')");
    }),
  ).rejects.toThrow();
  await expect(
    db.query(
      "update triad.team_members set is_leader=false where is_leader and team_id='TECH-1'",
    ),
  ).rejects.toThrow();
  await expect(
    db.query(
      "update triad.team_members set is_leader=true where not is_leader and team_id='TECH-1'",
    ),
  ).rejects.toThrow();
  await expect(
    db.query(
      "insert into triad.team_members select user_id,'TECH-2',2,false from triad.team_members where team_id='TECH-1' limit 1",
    ),
  ).rejects.toThrow();
  await expect(
    db.query("update triad.team_members set slot=6 where team_id='TECH-1'"),
  ).rejects.toThrow();
  const {
    rows: [u],
  } = await db.query(
    "insert into triad.users(registration_number,name,email) values('251090050453','Test','new@example.test') returning id",
  );
  const outcomes = await Promise.allSettled([
    db.query("insert into triad.team_members values($1,'TECH-1',3,false)", [
      u.id,
    ]),
    db.query("insert into triad.team_members values($1,'TECH-2',2,false)", [
      u.id,
    ]),
  ]);
  expect(outcomes.filter((o) => o.status === "fulfilled").length).toBe(1);
});

test("sessions expire, mutation origins are protected and validation errors identify fields", async () => {
  await activate();
  const cookie = await login();
  await db.query(
    "update triad.sessions set expires_at=now()-interval '1 second'",
  );
  expect((await call("/sessions/current", undefined, cookie)).status).toBe(401);
  expect(
    (
      await call(
        "/sessions",
        { registrationNumber: "251090050450", password: "x" },
        undefined,
        undefined,
        "https://attacker.example",
      )
    ).status,
  ).toBe(403);
  const bad = await call("/auth/activation/request-otp", {
    registrationNumber: "",
  });
  expect(bad.status).toBe(400);
  expect((await bad.json()).error.fields.registrationNumber).toBeDefined();
  const event = await (await call("/event")).json();
  expect(event.startsAt).toBe(config.EVENT_START);
  expect(Number.isFinite(Date.parse(event.serverTime))).toBe(true);
});

test("dummy OTP mode keeps real challenge, grant, expiry and session-revocation checks", async () => {
  server.closeAllConnections();
  await new Promise<void>((r) => server.close(() => r()));
  server = createApp(config, db, dummyDelivery).listen(0);
  await new Promise<void>((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  expect(
    (await (await fetch(`${base}/health/ready`)).json()).emailDelivery,
  ).toBe("dummy");
  const ch = await request("activation");
  const unknown = await request("activation", "251090999999");
  expect(unknown.message).toBe(ch.message);
  expect(ch.deliveryMode).toBe("dummy");
  expect(ch.message).toContain(DUMMY_OTP);
  expect(ch.message).toContain("No email is sent");
  expect(
    (await verify("activation", unknown.challengeId, DUMMY_OTP)).status,
  ).toBe(400);
  expect((await verify("reset", ch.challengeId, DUMMY_OTP)).status).toBe(400);
  expect((await verify("activation", ch.challengeId, "999999")).status).toBe(
    400,
  );
  const granted = await verify("activation", ch.challengeId, DUMMY_OTP);
  expect(granted.status).toBe(200);
  expect((await verify("activation", ch.challengeId, DUMMY_OTP)).status).toBe(
    400,
  );
  const grant = await granted.json();
  expect(
    (
      await call("/auth/activation/password", {
        grant: grant.grant,
        password: "long-test-password-123",
      })
    ).status,
  ).toBe(204);
  const cookie = await login();
  const reset = await request("reset");
  const resetGrant = await (
    await verify("reset", reset.challengeId, DUMMY_OTP)
  ).json();
  expect(
    (
      await call("/auth/reset/password", {
        grant: resetGrant.grant,
        password: "dummy-new-password-123",
      })
    ).status,
  ).toBe(204);
  expect((await call("/sessions/current", undefined, cookie)).status).toBe(401);
  expect(
    (
      await call("/auth/reset/password", {
        grant: resetGrant.grant,
        password: "another-password-123",
      })
    ).status,
  ).toBe(400);
  const expired = await request("activation", "251090050451");
  await db.query(
    "update triad.otp_challenges set expires_at=now()-interval '1 second' where id=$1",
    [expired.challengeId],
  );
  expect(
    (await verify("activation", expired.challengeId, DUMMY_OTP)).status,
  ).toBe(400);
  const limited = await request("activation", "251090050452");
  for (let i = 0; i < 5; i++)
    expect(
      (await verify("activation", limited.challengeId, "000000")).status,
    ).toBe(400);
  expect(
    (await verify("activation", limited.challengeId, DUMMY_OTP)).status,
  ).toBe(400);
});

test("dummy OTP configuration and adapter injection are blocked in production", () => {
  expect(() =>
    loadConfig({
      DATABASE_URL: config.DATABASE_URL,
      FRONTEND_ORIGIN: "https://example.test",
      TOKEN_SECRET: config.TOKEN_SECRET,
      NODE_ENV: "production",
      OTP_DELIVERY_MODE: "dummy",
    }),
  ).toThrow("only available in development");
  expect(() =>
    createApp({ ...config, NODE_ENV: "production" }, db, dummyDelivery),
  ).toThrow("cannot be used in production");
});

test("unconfigured delivery is honestly unavailable for known and unknown registrations", async () => {
  const unavailable = createApp(config, db).listen(0);
  await new Promise<void>((r) => unavailable.once("listening", r));
  const url = `http://127.0.0.1:${(unavailable.address() as { port: number }).port}/api/v1/auth/activation/request-otp`;
  try {
    for (const registrationNumber of ["251090050450", "251090999999"]) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Origin: config.FRONTEND_ORIGIN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ registrationNumber }),
      });
      expect(res.status).toBe(503);
      expect((await res.json()).error.code).toBe("DELIVERY_UNAVAILABLE");
    }
  } finally {
    unavailable.closeAllConnections();
    await new Promise<void>((r) => unavailable.close(() => r()));
  }
  expect(messages.length).toBe(0);
});

test("private schema denies unrelated database roles", async () => {
  await pg.exec(
    "reset role; create role unrelated nologin; set role unrelated;",
  );
  try {
    await expect(pg.query("select * from triad.users")).rejects.toThrow(
      "permission denied",
    );
  } finally {
    await pg.exec("reset role; set role triad_runtime;");
  }
});

test("simultaneous OTP verification and password setup each have one winner", async () => {
  const ch = await request("activation"),
    code = messages.at(-1)!.code;
  const verifications = await Promise.all([
    verify("activation", ch.challengeId, code),
    verify("activation", ch.challengeId, code),
  ]);
  expect(verifications.map((r) => r.status).sort()).toEqual([200, 400]);
  const grant = await verifications.find((r) => r.status === 200)!.json();
  const setups = await Promise.all([
    call("/auth/activation/password", {
      grant: grant.grant,
      password: "first-long-password-123",
    }),
    call("/auth/activation/password", {
      grant: grant.grant,
      password: "second-long-password-123",
    }),
  ]);
  expect(setups.map((r) => r.status).sort()).toEqual([204, 400]);
});

test("concurrent imports cannot assign a participant to two teams", async () => {
  const m = {
    registrationNumber: "251090050454",
    name: "Test import",
    email: "import@example.test",
    isLeader: true,
  };
  const imports = await Promise.allSettled([
    importRegistrations(db, [{ id: "NEW-A", members: [m] }]),
    importRegistrations(db, [{ id: "NEW-B", members: [m] }]),
  ]);
  expect(imports.filter((r) => r.status === "fulfilled").length).toBe(1);
  const {
    rows: [r],
  } = await db.query(
    "select count(*)::int as n from triad.team_members m join triad.users u on u.id=m.user_id where u.registration_number='251090050454'",
  );
  expect(r.n).toBe(1);
});

test("OTP expiry is checked after waiting for an account lock", async () => {
  const ch = await request("activation"),
    code = messages.at(-1)!.code;
  const {
    rows: [u],
  } = await db.query(
    "select id from triad.users where registration_number='251090050450'",
  );
  let acquired!: () => void, release!: () => void;
  const entered = new Promise<void>((r) => {
    acquired = r;
  });
  const unlocked = new Promise<void>((r) => {
    release = r;
  });
  const holder = db.transaction(async (c) => {
    await c.query("select id from triad.users where id=$1 for update", [u.id]);
    acquired();
    await unlocked;
  });
  await entered;
  await pg.exec(
    `reset role; update triad.otp_challenges set expires_at=clock_timestamp()+interval '200 milliseconds' where id='${ch.challengeId}'; set role triad_runtime;`,
  );
  const verification = verify("activation", ch.challengeId, code);
  await Bun.sleep(350);
  release();
  await holder;
  expect((await verification).status).toBe(400);
});

test("session refreshes do not spend the authentication attempt budget", async () => {
  for (let i = 0; i < 65; i++)
    expect((await call("/sessions/current")).status).toBe(401);
  for (let i = 0; i < 60; i++)
    expect((await call("/sessions", {})).status).toBe(400);
  expect((await call("/sessions", {})).status).toBe(429);
});
