import "server-only";
import type { Pool } from "pg";
import { CoreError } from "./database";
import type { StaffAuth } from "./staff-auth";

export type StaffRole = "organizer" | "attendant";
export type StaffScope = { organizationId: string; eventId: string; counterId: string };
export type StaffContext = StaffScope & { membershipId: string; role: StaffRole; organization: string; event: string; counter: string };
export async function staffAccess(pool: Pool, auth: StaffAuth, headers: Headers) {
  const session = await auth.api.getSession({ headers, query: { disableCookieCache: true, disableRefresh: true } });
  if (!session) throw new CoreError("UNAUTHENTICATED", "Entre com seu acesso de equipe.");
  const result = await pool.query(`SELECT m.id AS "membershipId",m.organization_id AS "organizationId",m.event_id AS "eventId",m.counter_id AS "counterId",m.role,
    o.name AS organization,e.name AS event,c.name AS counter
    FROM nopique.staff_identities i JOIN nopique.staff_memberships m ON m.user_id=i.user_id
    JOIN nopique.organizations o ON o.id=m.organization_id
    JOIN nopique.events e ON (e.id,e.organization_id)=(m.event_id,m.organization_id)
    JOIN nopique.counters c ON (c.id,c.event_id,c.organization_id)=(m.counter_id,m.event_id,m.organization_id)
    WHERE i.user_id=$1 AND i.enabled AND m.revoked_at IS NULL ORDER BY o.name,e.name,c.name`, [session.user.id]);
  if (!result.rowCount) throw new CoreError("FORBIDDEN", "Seu acesso de equipe não está disponível. Fale com o responsável.");
  // DTO sem token, hash, identificador de sessão ou dados de compradores.
  return { user: { id: session.user.id, name: session.user.name }, contexts: result.rows as StaffContext[] };
}
export async function requireStaffContext(pool: Pool, auth: StaffAuth, headers: Headers, requested: StaffScope, roles: readonly StaffRole[]) {
  const access = await staffAccess(pool, auth, headers);
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (![requested.organizationId, requested.eventId, requested.counterId].every(v => typeof v === "string" && uuid.test(v))) throw new CoreError("FORBIDDEN", "Contexto não autorizado.");
  const context = access.contexts.find(c => c.organizationId === requested.organizationId && c.eventId === requested.eventId && c.counterId === requested.counterId && roles.includes(c.role));
  if (!context) throw new CoreError("FORBIDDEN", "Contexto não autorizado.");
  return { actorId: access.user.id, ...context };
}
