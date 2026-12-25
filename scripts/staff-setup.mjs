import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
const file = ".env.staff.local";
if (existsSync(file)) console.log("Configuração privada de equipe já existe; preservada.");
else { writeFileSync(file, `BETTER_AUTH_SECRET=${randomBytes(48).toString("hex")}\nBETTER_AUTH_URL=http://127.0.0.1:3000\n`, { mode: 0o600 }); console.log("Configuração privada gerada em .env.staff.local (ignorada). Nenhuma conta foi criada."); }
