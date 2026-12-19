import "server-only";
import { Pool, type PoolClient } from "pg";

export class CoreError extends Error {
  constructor(public readonly code: string, message: string) { super(message); this.name = "CoreError"; }
}

// Nesta fundação só aceitamos alvos locais explicitamente de desenvolvimento/teste.
export function databasePool(kind: "development" | "test" = "development") {
  const raw = process.env[kind === "test" ? "TEST_DATABASE_URL" : "DATABASE_URL"];
  if (!raw) throw new CoreError("DB_CONFIG", "Configure o banco local conforme docs/NUCLEO_SERVIDOR.md.");
  let value: URL;
  try { value = new URL(raw); } catch { throw new CoreError("DB_CONFIG", "Configuração de banco inválida."); }
  const expected = kind === "test" ? "nopique_test" : "nopique_dev";
  if (!["postgres:", "postgresql:"].includes(value.protocol) || !["localhost", "127.0.0.1", "[::1]"].includes(value.hostname) || value.pathname !== `/${expected}` || value.search || value.hash) {
    throw new CoreError("DB_TARGET", "Alvo recusado: use banco local nopique_dev/nopique_test, sem parâmetros adicionais.");
  }
  return new Pool({ host: value.hostname.replaceAll(/[\[\]]/g, ""), port: Number(value.port || 5432), database: expected, user: decodeURIComponent(value.username), password: decodeURIComponent(value.password), max: 8, connectionTimeoutMillis: 5000, idleTimeoutMillis: 1000, application_name: "nopique-internal-development" });
}

export async function inTransaction<T>(pool: Pool, fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SET LOCAL lock_timeout = '5s'");
    await client.query("SET LOCAL statement_timeout = '15s'");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); }
}

export async function assertTestDatabase(pool: Pool) {
  const identity = await pool.query("SELECT current_database() AS name");
  if (identity.rows[0]?.name !== "nopique_test" || process.env.NOPIQUE_ALLOW_TEST_CLEANUP !== "1") throw new CoreError("TEST_GUARD", "Testes exigem banco nopique_test e permissão explícita de limpeza de fixtures.");
  const marker = await pool.query("SELECT project FROM public.nopique_test_guard");
  if (marker.rows.length !== 1 || marker.rows[0]?.project !== "nopique-integration-only") throw new CoreError("TEST_GUARD", "Marcador de banco exclusivo de teste não encontrado.");
}
