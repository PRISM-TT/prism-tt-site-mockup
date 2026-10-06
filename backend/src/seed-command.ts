import { mkdir, readFile, unlink, writeFile, rename } from "node:fs/promises";
import { loadConfig } from "./config";
import { database } from "./db";
import {
  cleanupSeed,
  convertSeedRegistrationNumbers,
  createSeed,
  insertSeed,
  seedManifestSchema,
  seedMarkdown,
} from "./seed";

const command = process.argv[2];
if (!["create", "cleanup", "convert"].includes(command ?? ""))
  throw new Error(
    "Usage: bun run seed | bun run seed:cleanup | bun run seed:registration-format",
  );
const config = loadConfig();
if (config.NODE_ENV === "production")
  throw new Error("Temporary test seeding is disabled in production.");
const directory = new URL("../.seed/", import.meta.url);
const file = new URL("participants.json", directory);
const db = database(config.DATABASE_URL);
try {
  if (command === "create") {
    const manifest = createSeed();
    await mkdir(directory, { recursive: true, mode: 0o700 });
    // Preserve recovery information even if database insertion is interrupted.
    await writeFile(file, JSON.stringify(manifest, null, 2) + "\n", {
      flag: "wx",
      mode: 0o600,
    });
    console.log(
      "Preparing 100 test accounts with individual Argon2id hashes...",
    );
    await insertSeed(db, manifest);
    await writeFile(
      new URL("test-users.md", directory),
      seedMarkdown(manifest),
      { mode: 0o600 },
    );
    console.log(
      `Seeded 100 verified test participants across ${manifest.teams.length} teams.`,
    );
    console.log(
      `Leader: ${manifest.people[0]!.registrationNumber}\nMember: ${manifest.people[1]!.registrationNumber}\nPassword: ${manifest.password}`,
    );
    console.log(
      "All accounts and team assignments: backend/.seed/participants.json. Remove with bun run seed:cleanup.",
    );
  } else if (command === "convert") {
    const manifest = seedManifestSchema.parse(
      JSON.parse(await readFile(file, "utf8")),
    );
    // Backup allows recovery if the process stops between DB commit and atomic file replacement.
    const backup = new URL("participants.before-format.json", directory);
    try {
      await writeFile(backup, JSON.stringify(manifest, null, 2) + "\n", {
        flag: "wx",
        mode: 0o600,
      });
    } catch (error) {
      if (
        !(
          typeof error === "object" &&
          error &&
          "code" in error &&
          error.code === "EEXIST"
        )
      )
        throw error;
    }
    const updated = await convertSeedRegistrationNumbers(db, manifest);
    const nextFile = new URL("participants.next.json", directory);
    await writeFile(nextFile, JSON.stringify(updated, null, 2) + "\n", {
      mode: 0o600,
    });
    await rename(nextFile, file);
    await writeFile(
      new URL("test-users.md", directory),
      seedMarkdown(updated),
      { mode: 0o600 },
    );
    console.log(
      `Converted ${updated.people.length} test registration numbers. Leader: ${updated.people[0]!.registrationNumber}; member: ${updated.people[1]!.registrationNumber}. Passwords, usernames and team assignments preserved.`,
    );
  } else {
    const manifest = seedManifestSchema.parse(
      JSON.parse(await readFile(file, "utf8")),
    );
    console.log(
      "Removed temporary test data:",
      await cleanupSeed(db, manifest),
    );
    await unlink(file);
  }
} finally {
  await db.close();
}
