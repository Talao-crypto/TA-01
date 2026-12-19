// PostgreSQL portátil Windows, sem serviço, PATH global ou banco externo.
import { createHash, randomBytes } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { execFileSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cache = path.join(homedir(), ".cache", "nopique-postgres-18.7");
const data = path.join(cache, "data");
const bin = path.join(cache, "runtime", "pgsql", "bin");
const marker = path.join(cache, "nopique-owner.json");
const envFile = path.join(root, ".env.database.local");
const archive = path.join(cache, "postgresql-18.7-4-windows-x64-binaries.zip");
const url = "https://get.enterprisedb.com/postgresql/postgresql-18.7-4-windows-x64-binaries.zip";
const checksum = "c9bf7cec5fc3943bd89a3212db22d23394b1b14fa021432395bd1cbd05e77347";
const port = 55432;
const action = process.argv[2] ?? "start";
let stage = "preparação";
function run(exe, args, options = {}) { return execFileSync(exe, args, { windowsHide: true, stdio: "pipe", ...options }); }
function owned() {
  if (!existsSync(marker) || JSON.parse(readFileSync(marker, "utf8")).project !== "nopique-local-development") throw new Error("Pasta sem marcador NoPique. Nenhum processo/banco foi alterado.");
  if (!path.resolve(data).startsWith(path.resolve(cache) + path.sep)) throw new Error("Pasta de dados fora do cache esperado.");
}
function ctl(...args) { owned(); return run(path.join(bin, "pg_ctl.exe"), ["-D", data, ...args], { stdio: "ignore", timeout: 75000 }); }

try {
  if (process.platform !== "win32") throw new Error("Este auxiliar é para Windows. Use PostgreSQL local e o setup descrito em docs/NUCLEO_SERVIDOR.md.");
  if (!["start", "stop", "status"].includes(action)) throw new Error("Use start, stop ou status.");
  if (action !== "start") {
    if (action === "stop") { ctl("stop", "-m", "fast", "-w"); console.log("Somente o PostgreSQL portátil NoPique foi encerrado."); }
    else { ctl("status"); console.log("PostgreSQL portátil NoPique está ativo na porta 55432."); }
    process.exit(0);
  }
  mkdirSync(cache, { recursive: true });
  if (!existsSync(path.join(bin, "postgres.exe"))) {
    if (!existsSync(archive)) {
      console.log("Baixando binários PostgreSQL/EDB para cache local (sem instalador/serviço)…");
      stage = "download";
      const response = await fetch(url);
      if (!response.ok || !response.body) throw new Error("Binários oficiais indisponíveis; consulte a documentação de setup.");
      await pipeline(Readable.fromWeb(response.body), createWriteStream(archive));
    }
    stage = "checksum";
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(archive)) hash.update(chunk);
    if (hash.digest("hex") !== checksum) throw new Error("Checksum incorreto. Binários não foram extraídos/executados.");
    mkdirSync(path.join(cache, "runtime"), { recursive: true });
    stage = "extração";
    // tar.exe é o extrator nativo do Windows atual; evita limitações do Expand-Archive antigo.
    run("tar.exe", ["-xf", archive, "-C", path.join(cache, "runtime")]);
  }
  if (!existsSync(marker)) {
    if (existsSync(data) || existsSync(envFile)) throw new Error("Dados/configuração já existem sem marcador. Preparação interrompida para preservar arquivos.");
    const password = randomBytes(24).toString("hex");
    writeFileSync(marker, JSON.stringify({ project: "nopique-local-development", port, password }), { mode: 0o600 });
  }
  owned();
  stage = "inicialização do cluster";
  const state = JSON.parse(readFileSync(marker, "utf8"));
  if (!existsSync(path.join(data, "PG_VERSION"))) {
    const passwordFile = path.join(cache, "init-password.txt");
    writeFileSync(passwordFile, state.password + "\n", { mode: 0o600 });
    run(path.join(bin, "initdb.exe"), ["-D", data, "-U", "nopique_local", "--pwfile=" + passwordFile, "--auth=scram-sha-256", "--encoding=UTF8", "--locale=C"]);
  }
  stage = "início do processo local";
  try { ctl("status"); }
  catch { ctl("start", "-o", "-h 127.0.0.1 -p 55432", "-l", path.join(cache, "postgres.log"), "-w"); }
  stage = "criação dos bancos locais";
  const psqlEnv = { ...process.env, PGPASSWORD: state.password };
  const psql = (...args) => run(path.join(bin, "psql.exe"), ["-h", "127.0.0.1", "-p", String(port), "-U", "nopique_local", "-v", "ON_ERROR_STOP=1", ...args], { env: psqlEnv });
  for (const name of ["nopique_dev", "nopique_test"]) {
    const found = psql("-d", "postgres", "-tAc", `SELECT 1 FROM pg_database WHERE datname='${name}'`).toString().trim();
    if (!found) {
      psql("-d", "postgres", "-c", `CREATE DATABASE ${name}`);
      if (name === "nopique_test") psql("-d", name, "-c", "CREATE TABLE public.nopique_test_guard (project text PRIMARY KEY); INSERT INTO public.nopique_test_guard VALUES ('nopique-integration-only');");
    }
  }
  if (!existsSync(envFile)) writeFileSync(envFile, `DATABASE_URL=postgresql://nopique_local:${state.password}@127.0.0.1:${port}/nopique_dev\nTEST_DATABASE_URL=postgresql://nopique_local:${state.password}@127.0.0.1:${port}/nopique_test\nNOPIQUE_ALLOW_TEST_CLEANUP=1\n`, { mode: 0o600 });
  console.log("PostgreSQL portátil NoPique pronto em 127.0.0.1:55432. Bancos dev/test separados; credenciais em .env.database.local (ignorado, não compartilhar).");
} catch {
  // Não imprimir stdout/stderr do subprocesso, env ou URLs de conexão.
  console.error(`PostgreSQL portátil não ficou pronto (${stage}). Nenhum serviço Windows foi instalado. Confira os arquivos locais do cache e docs/NUCLEO_SERVIDOR.md; integração ainda precisa de banco real.`);
  process.exitCode = 1;
}
