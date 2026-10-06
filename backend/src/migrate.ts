import { Pool } from "pg";
import { createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
const url = process.env.MIGRATION_DATABASE_URL;
if (!url)
  throw new Error(
    "MIGRATION_DATABASE_URL is required; use a migration administrator, never a frontend key.",
  );
const pool = new Pool({
  connectionString: url,
  max: 1,
  connectionTimeoutMillis: 5000,
});
const c = await pool.connect();
try {
  await c.query(
    "select pg_advisory_lock(hashtextextended('triad:migrations',0))",
  );
  await c.query("create schema if not exists triad_migrations");
  await c.query("revoke all on schema triad_migrations from public");
  await c.query(
    "create table if not exists triad_migrations.entries(name text primary key, checksum text not null, applied_at timestamptz not null default now())",
  );
  const dir = new URL("../migrations/", import.meta.url);
  for (const name of (await readdir(dir))
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    const sql = await Bun.file(new URL(name, dir)).text();
    const checksum = createHash("sha256").update(sql).digest("hex");
    const {
      rows: [previous],
    } = await c.query(
      "select checksum from triad_migrations.entries where name=$1",
      [name],
    );
    if (previous) {
      if (previous.checksum !== checksum)
        throw new Error(`Applied migration ${name} has changed`);
      continue;
    }
    await c.query("begin");
    try {
      await c.query(sql);
      await c.query(
        "insert into triad_migrations.entries(name,checksum) values($1,$2)",
        [name, checksum],
      );
      await c.query("commit");
      console.log(`Applied ${name}`);
    } catch (e) {
      await c.query("rollback");
      throw e;
    }
  }
} finally {
  await c.query(
    "select pg_advisory_unlock(hashtextextended('triad:migrations',0))",
  );
  c.release();
  await pool.end();
}
