import "server-only";
import { assertTestDatabase, databasePool, CoreError } from "./database";
import type { Pool } from "pg";

export function staffEnvironment() {
  // O launcher npm carrega os arquivos privados antes de iniciar Next/CLI.
  // Não ler arquivos no grafo do app: o tracing de build não deve incluí-los.
  const [major,minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || major === 22 && minor < 12) throw new CoreError("STAFF_RUNTIME", "Reinicie com npm run dev para usar o runtime compatível da equipe.");
  const origin = process.env.BETTER_AUTH_URL;
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!origin || !secret || !/^[a-f0-9]{96}$/i.test(secret)) throw new CoreError("STAFF_CONFIG", "Prepare o ambiente privado com npm run staff:setup (segredo aleatório de 48 bytes em hexadecimal).");
  let url: URL;
  try { url = new URL(origin); } catch { throw new CoreError("STAFF_CONFIG", "Origem de equipe inválida."); }
  if (url.origin !== origin || url.username || url.password || (url.protocol !== "https:" && !(url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname)))) throw new CoreError("STAFF_CONFIG", "Equipe exige origem HTTPS ou HTTP local explícito.");
  return { origin, secret };
}

let pool: Pool | undefined;
export async function staffPool() {
  staffEnvironment();
  if (!pool) pool = databasePool(process.env.NOPIQUE_AUTH_TEST_MODE === "1" ? "test" : "development");
  if (process.env.NOPIQUE_AUTH_TEST_MODE === "1") await assertTestDatabase(pool);
  return pool;
}
