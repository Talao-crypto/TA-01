import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { databasePool, assertTestDatabase } = require("../.server-build/server/database.js");
const { migrateDatabase, seedDatabase } = require("../.server-build/server/migrations.js");
const action = process.argv[2];
const test = process.argv.includes("--test");
let pool;
try {
  if (!["migrate", "seed", "check"].includes(action)) throw new Error("Comando inválido");
  pool = databasePool(test ? "test" : "development");
  if (test) await assertTestDatabase(pool);
  if (action === "migrate") await migrateDatabase(pool);
  if (action === "seed") await seedDatabase(pool);
  if (action === "check") await pool.query("SELECT 1");
  console.log(`Banco local de ${test ? "teste" : "desenvolvimento"}: ${action} concluído. Nenhum pagamento real.`);
} catch (error) {
  const code = typeof error?.code === "string" && /^[A-Z0-9_]+$/.test(error.code) ? error.code : "DB_UNAVAILABLE";
  console.error(`Operação de banco não concluída (${code}). Confira configuração local e docs/NUCLEO_SERVIDOR.md; nenhuma credencial foi impressa.`);
  process.exitCode = 1;
} finally { await pool?.end(); }
