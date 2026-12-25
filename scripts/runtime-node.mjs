// Seleção por processo; não altera Node instalado ou PATH/configuração global.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { loadEnvFile } from "node:process";
try {
  for (const file of [".env.database.local", ".env.staff.local"]) if (existsSync(file)) loadEnvFile(file);
} catch { console.error("Não foi possível carregar a configuração privada local. Confira os arquivos ignorados; nenhum valor foi impresso."); process.exit(1); }
function compatible(version) { const [major, minor] = version.split(".").map(Number); return major > 22 || major === 22 && minor >= 12; }
const candidates = [process.execPath, process.env.NOPIQUE_NODE_EXECUTABLE, path.join(homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "bin", "node.exe")].filter(Boolean);
let executable;
for (const candidate of candidates) {
  if (!existsSync(candidate)) continue;
  try { if (compatible(execFileSync(candidate, ["-p", "process.versions.node"], { windowsHide: true, encoding: "utf8" }).trim())) { executable = candidate; break; } } catch { /* próximo runtime */ }
}
if (!executable) { console.error("A equipe requer Node >=22.12. Use um runtime compatível ou NOPIQUE_NODE_EXECUTABLE, sem alterar credenciais."); process.exit(1); }
const child = spawn(executable, process.argv.slice(2), { stdio: "inherit", windowsHide: true });
child.on("exit", (code) => process.exit(code ?? 1));
child.on("error", () => { console.error("Não foi possível iniciar o runtime compatível."); process.exit(1); });
