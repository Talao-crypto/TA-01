import "server-only";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import type { Pool } from "pg";
import { CoreError, inTransaction } from "./database";

export async function migrateDatabase(pool: Pool) {
  return inTransaction(pool, async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(706973010)");
    await client.query("CREATE SCHEMA IF NOT EXISTS nopique");
    await client.query("CREATE TABLE IF NOT EXISTS nopique.schema_migrations (version text PRIMARY KEY, checksum text NOT NULL)");
    const folder = path.join(process.cwd(), "db", "migrations");
    for (const file of (await readdir(folder)).filter((name) => /^\d+_[a-z_]+\.sql$/.test(name)).sort()) {
      const sql = await readFile(path.join(folder, file), "utf8");
      const checksum = createHash("sha256").update(sql).digest("hex");
      const previous = await client.query("SELECT checksum FROM nopique.schema_migrations WHERE version=$1", [file]);
      if (previous.rowCount) {
        if (previous.rows[0].checksum !== checksum) throw new CoreError("MIGRATION_CHANGED", "Migração já aplicada foi alterada. Crie uma nova migração; não apague o banco.");
        continue;
      }
      await client.query(sql);
      await client.query("INSERT INTO nopique.schema_migrations VALUES ($1,$2)", [file, checksum]);
    }
  });
}
export async function seedDatabase(pool: Pool) {
  const sql = await readFile(path.join(process.cwd(), "db", "seed.sql"), "utf8");
  return inTransaction(pool, async (client) => { await client.query("SELECT pg_advisory_xact_lock(706973011)"); await client.query(sql); });
}
