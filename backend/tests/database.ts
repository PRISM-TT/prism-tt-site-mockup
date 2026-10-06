import { PGlite } from "@electric-sql/pglite";
import { readdir } from "node:fs/promises";
import { database, type Connection, type Database } from "../src/db";
export interface TestAdmin {
  exec(sql: string): Promise<unknown>;
  query(sql: string): Promise<unknown>;
}
/** Never reads DATABASE_URL. Both modes create disposable, isolated databases. */
export async function testDatabase(): Promise<{ db: Database; pg: TestAdmin }> {
  if (process.env.TEST_NATIVE_POSTGRES === "1") {
    const { default: EmbeddedPostgres } = await import("embedded-postgres");
    const { mkdtemp } = await import("node:fs/promises");
    const { createServer } = await import("node:net");
    const portProbe = createServer();
    await new Promise<void>((r) => portProbe.listen(0, "127.0.0.1", r));
    const port = (portProbe.address() as { port: number }).port;
    await new Promise<void>((r) => portProbe.close(() => r()));
    const dir = await mkdtemp("/tmp/triad-postgres-test-");
    const cluster = new EmbeddedPostgres({
      databaseDir: dir,
      port,
      user: "postgres",
      password: "isolated-test-only",
      persistent: false,
      createPostgresUser: false,
      postgresFlags: ["-h", "127.0.0.1"],
      onLog: () => {},
      onError: () => {},
    });
    await cluster.initialise();
    await cluster.start();
    await cluster.createDatabase("triad_test");
    const admin = cluster.getPgClient("triad_test", "127.0.0.1");
    await admin.connect();
    const migrationUrl = `postgresql://postgres:isolated-test-only@127.0.0.1:${port}/triad_test`;
    // Exercise the real migration runner twice: creation and idempotent replay.
    for (let pass = 0; pass < 2; pass++) {
      const migration = Bun.spawn(
        [
          process.execPath,
          new URL("../src/migrate.ts", import.meta.url).pathname,
        ],
        {
          env: { ...process.env, MIGRATION_DATABASE_URL: migrationUrl },
          stdout: "pipe",
          stderr: "pipe",
        },
      );
      const output = await new Response(migration.stderr).text();
      if ((await migration.exited) !== 0)
        throw new Error(`Test migration failed: ${output}`);
    }
    const db = database(
      `postgresql://postgres:isolated-test-only@127.0.0.1:${port}/triad_test`,
    );
    const close = db.close;
    db.close = async () => {
      await close();
      await admin.end();
      await cluster.stop();
    };
    return {
      db,
      pg: { exec: (sql) => admin.query(sql), query: (sql) => admin.query(sql) },
    };
  }
  const pg = new PGlite();
  const migrationDir = new URL("../migrations/", import.meta.url);
  for (const name of (await readdir(migrationDir))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    await pg.exec("begin");
    try {
      await pg.exec(await Bun.file(new URL(name, migrationDir)).text());
      await pg.exec("commit");
    } catch (error) {
      await pg.exec("rollback");
      throw error;
    }
  }
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <T>(fn: () => Promise<T>): Promise<T> => {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  };
  const query: Connection["query"] = async (sql, values) => {
    const result = await pg.query(sql, values);
    return { rows: result.rows as never[], rowCount: result.affectedRows };
  };
  const db: Database = {
    query: (sql, values) => serial(() => query(sql, values)),
    transaction: (fn) =>
      serial(async () => {
        await pg.exec("begin");
        try {
          const result = await fn({ query });
          await pg.exec("commit");
          return result;
        } catch (e) {
          await pg.exec("rollback");
          throw e;
        }
      }),
    close: () => pg.close(),
  };
  return { db, pg };
}
