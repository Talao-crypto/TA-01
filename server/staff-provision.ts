import "server-only";
import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { CoreError, inTransaction } from "./database";
import { createStaffAuth } from "./staff-auth";
import type { StaffRole, StaffScope } from "./staff-access";

export async function provisionStaff(pool: Pool, settings: { origin: string; secret: string }, input: StaffScope & { email: string; name: string; password: string; role: StaffRole }) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length > 254 || !input.name.trim() || input.name.length > 100 || input.password.length < 12 || input.password.length > 128 || !["organizer","attendant"].includes(input.role)) throw new CoreError("STAFF_INPUT", "Informe dados válidos e senha entre 12 e 128 caracteres.");
  const context = await pool.query("SELECT 1 FROM nopique.counters WHERE (organization_id,event_id,id)=($1,$2,$3)", [input.organizationId,input.eventId,input.counterId]);
  if (!context.rowCount) throw new CoreError("STAFF_CONTEXT", "Vínculo de organização/evento/balcão inválido.");
  const existing = await pool.query('SELECT 1 FROM public.nopique_staff_user WHERE email=$1', [input.email.toLowerCase()]);
  if (existing.rowCount) throw new CoreError("STAFF_EXISTS", "Conta já existe; não foi alterada.");
  // Instância de cadastro existe apenas neste comando interno, nunca no handler público.
  const auth = createStaffAuth(pool, { ...settings, provision: true });
  const created = await auth.api.signUpEmail({ body: { email: input.email.toLowerCase(), name: input.name.trim(), password: input.password } });
  try {
    await inTransaction(pool, async client => {
      await client.query("INSERT INTO nopique.staff_identities(user_id) VALUES($1)", [created.user.id]);
      await client.query("INSERT INTO nopique.staff_memberships(id,user_id,organization_id,event_id,counter_id,role) VALUES($1,$2,$3,$4,$5,$6)", [randomUUID(),created.user.id,input.organizationId,input.eventId,input.counterId,input.role]);
    });
  } catch (error) {
    await pool.query("DELETE FROM public.nopique_staff_user WHERE id=$1", [created.user.id]);
    throw error;
  }
  return created.user.id;
}
