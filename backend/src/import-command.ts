import { loadConfig } from "./config";
import { database } from "./db";
import { importRegistrations } from "./import";
const [flag, file] = process.argv.slice(2);
if (flag !== "--normalized" || !file)
  throw new Error(
    "Usage: bun run import --normalized <reviewed-normalized.json>. Map the actual Techfest export before importing real data.",
  );
const config = loadConfig();
const db = database(config.DATABASE_URL);
try {
  console.log(await importRegistrations(db, await Bun.file(file).json()));
} finally {
  await db.close();
}
