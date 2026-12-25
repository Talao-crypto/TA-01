import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { staffEnvironment, staffPool } = require("../.server-build/server/staff-runtime.js");
const { provisionStaff } = require("../.server-build/server/staff-provision.js");
const action = process.argv[2];
let pool;
try {
  const settings = staffEnvironment();
  pool = await staffPool();
  const email = process.env.STAFF_EMAIL?.toLowerCase();
  if (!email) throw new Error("Entrada ausente");
  if (action === "create") {
    await provisionStaff(pool, settings, { email, name: process.env.STAFF_NAME ?? "", password: process.env.STAFF_PASSWORD ?? "", role: process.env.STAFF_ROLE ?? "attendant", organizationId: process.env.STAFF_ORGANIZATION_ID, eventId: process.env.STAFF_EVENT_ID, counterId: process.env.STAFF_COUNTER_ID });
    console.log("Conta e vínculo de equipe criados. Nenhuma senha foi impressa.");
  } else if (["revoke-sessions","revoke-member","disable-user"].includes(action)) {
    const user = await pool.query("SELECT id FROM public.nopique_staff_user WHERE email=$1", [email]);
    if (user.rowCount !== 1) throw new Error("Conta não localizada");
    const id = user.rows[0].id;
    if (action === "revoke-sessions") await pool.query('DELETE FROM public.nopique_staff_session WHERE "userId"=$1', [id]);
    if (action === "disable-user") await pool.query("UPDATE nopique.staff_identities SET enabled=false WHERE user_id=$1", [id]);
    if (action === "revoke-member") {
      const result = await pool.query("UPDATE nopique.staff_memberships SET revoked_at=clock_timestamp() WHERE user_id=$1 AND id=$2 AND revoked_at IS NULL", [id,process.env.STAFF_MEMBERSHIP_ID]);
      if (!result.rowCount) throw new Error("Vínculo não localizado");
    }
    console.log("Revogação aplicada. O próximo acesso consulta o banco novamente.");
  } else throw new Error("Comando inválido");
} catch (error) {
  const code = typeof error?.code === "string" && /^[A-Z0-9_]+$/.test(error.code) ? error.code : "STAFF_COMMAND";
  console.error(`Operação de equipe não concluída (${code}). Confira docs/ACESSO_EQUIPE.md; dados privados não são impressos.`);
  process.exitCode = 1;
} finally { delete process.env.STAFF_PASSWORD; await pool?.end(); }
