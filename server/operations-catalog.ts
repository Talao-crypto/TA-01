import "server-only";
import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import type { CatalogSnapshot, OperationMutation, OperationScope } from "../lib/operations-contract";
import { CoreError, inTransaction } from "./database";
import type { StaffAuth } from "./staff-auth";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const campusScope: OperationScope = { organizationId: "10000000-0000-4000-8000-000000000001", eventId: "20000000-0000-4000-8000-000000000001", counterId: "30000000-0000-4000-8000-000000000001" };
function validScope(input: unknown): asserts input is OperationScope {
  if (!input || typeof input !== "object" || !["organizationId", "eventId", "counterId"].every(key => uuid.test(String((input as Record<string, unknown>)[key] ?? "")))) throw new CoreError("FORBIDDEN", "Contexto não autorizado.");
}
function values(scope: OperationScope) { return [scope.organizationId, scope.eventId, scope.counterId]; }
const fieldText = (value: unknown, limit: number, empty = false): value is string => typeof value === "string" && value.length <= limit && (empty || !!value.trim()) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
const integer = (value: unknown, min = 0) => Number.isSafeInteger(value) && Number(value) >= min && Number(value) <= 1000000;
export function parseOperation(input: unknown): OperationMutation {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new CoreError("INPUT", "Informe uma alteração válida.");
  const data = input as Record<string, unknown>;
  validScope(data.scope);
  const productKeys = ["name", "description", "priceCents", "isAvailable", "alcoholic", "stockTotal"];
  let keys: string[];
  if (data.action === "event") {
    keys = ["scope", "action", "name", "counterName", "counterLocation", "isOpen", "version"];
    if (!fieldText(data.name, 120) || !fieldText(data.counterName, 120) || !fieldText(data.counterLocation, 200, true) || typeof data.isOpen !== "boolean" || !integer(data.version, 1)) throw new CoreError("INPUT", "Confira nome, balcão, localização e versão do evento.");
  } else if (data.action === "product" || data.action === "createProduct") {
    keys = ["scope", "action", ...productKeys, ...(data.action === "product" ? ["productId", "version"] : [])];
    if (!fieldText(data.name, 120) || !fieldText(data.description, 300, true) || !integer(data.priceCents) || !integer(data.stockTotal) || typeof data.isAvailable !== "boolean" || typeof data.alcoholic !== "boolean" || data.action === "product" && (!uuid.test(String(data.productId)) || !integer(data.version, 1))) throw new CoreError("INPUT", "Confira os campos do produto. Preço e estoque devem ser inteiros válidos.");
  } else throw new CoreError("INPUT", "Ação desconhecida.");
  if (Object.keys(data).some(key => !keys.includes(key)) || Object.keys(data.scope).some(key => !["organizationId", "eventId", "counterId"].includes(key))) throw new CoreError("INPUT", "Há campos não reconhecidos nesta alteração.");
  return data as OperationMutation;
}

/** Locks persist through COMMIT: session/logout and membership revocation cannot race a mutation. */
export async function authenticatedSession(auth: StaffAuth, headers: Headers) {
  const session = await auth.api.getSession({ headers, query: { disableCookieCache: true, disableRefresh: true } });
  if (!session) throw new CoreError("UNAUTHENTICATED", "Entre com seu acesso de equipe.");
  return session;
}
export async function lockOrganizer(client: PoolClient, session: { session: { id: string }; user: { id: string } }, scope: OperationScope) {
  validScope(scope);
  const allowed = await client.query(`SELECT m.id FROM nopique.staff_memberships m
    JOIN nopique.staff_identities i ON i.user_id=m.user_id
    JOIN public.nopique_staff_session s ON s."userId"=i.user_id
    WHERE m.organization_id=$1 AND m.event_id=$2 AND m.counter_id=$3 AND m.role='organizer'
      AND m.revoked_at IS NULL AND i.enabled AND s.id=$4 AND s."userId"=$5 AND s."expiresAt">clock_timestamp()
    FOR SHARE OF m,i,s`, [...values(scope), session.session.id, session.user.id]);
  if (!allowed.rowCount) throw new CoreError("FORBIDDEN", "Somente o organizador deste evento pode fazer essa alteração.");
}

async function readCatalog(client: Pick<PoolClient, "query">, scope: OperationScope): Promise<CatalogSnapshot> {
  const event = await client.query(`SELECT e.id,e.organization_id AS "organizationId",c.id AS "counterId",e.name,c.name AS "counterName",c.location AS "counterLocation",e.is_open AS "isOpen",e.version
    FROM nopique.events e JOIN nopique.counters c ON (c.event_id,c.organization_id)=(e.id,e.organization_id)
    WHERE e.organization_id=$1 AND e.id=$2 AND c.id=$3`, values(scope));
  if (!event.rowCount) throw new CoreError("NOT_FOUND", "Evento não encontrado.");
  const products = await client.query(`SELECT p.id,p.name,p.description,p.price_cents AS "priceCents",p.is_available AS "isAvailable",p.alcoholic,p.version,
    COALESCE(i.total,0) AS "stockTotal",COALESCE(i.reserved,0) AS "stockReserved",COALESCE(i.sold,0) AS "stockSold"
    FROM nopique.products p LEFT JOIN nopique.product_inventory i ON i.product_id=p.id AND i.event_id=p.event_id AND i.organization_id=p.organization_id
    WHERE p.organization_id=$1 AND p.event_id=$2 ORDER BY p.name,p.id`, [scope.organizationId, scope.eventId]);
  return { event: event.rows[0], products: products.rows };
}
export async function publicCatalog(pool: Pool, slug: string): Promise<CatalogSnapshot> {
  if (slug !== "festa-do-campus") throw new CoreError("NOT_FOUND", "Evento não encontrado.");
  return inTransaction(pool, client => readCatalog(client, campusScope));
}
export async function organizerCatalog(pool: Pool, auth: StaffAuth, headers: Headers, scope: OperationScope) {
  const session = await authenticatedSession(auth, headers);
  return inTransaction(pool, async client => { await lockOrganizer(client, session, scope); return readCatalog(client, scope); });
}
export async function updateCatalog(pool: Pool, auth: StaffAuth, headers: Headers, input: unknown) {
  const operation = parseOperation(input), scope = operation.scope;
  const session = await authenticatedSession(auth, headers);
  return inTransaction(pool, async client => {
    await lockOrganizer(client, session, scope);
    // Global lock order matches checkout: event, inventory, product.
    const event = await client.query("SELECT version FROM nopique.events WHERE organization_id=$1 AND id=$2 FOR UPDATE", [scope.organizationId, scope.eventId]);
    if (!event.rowCount) throw new CoreError("NOT_FOUND", "Evento não encontrado.");
    if (operation.action === "event") {
      if (event.rows[0].version !== operation.version) throw new CoreError("VERSION_CONFLICT", "O evento mudou em outra tela. Recarregue antes de salvar.");
      await client.query("UPDATE nopique.events SET name=$3,is_open=$4,version=version+1 WHERE organization_id=$1 AND id=$2", [scope.organizationId, scope.eventId, operation.name.trim(), operation.isOpen]);
      await client.query("UPDATE nopique.counters SET name=$4,location=$5 WHERE organization_id=$1 AND event_id=$2 AND id=$3", [...values(scope), operation.counterName.trim(), operation.counterLocation.trim()]);
    } else if (operation.action === "createProduct") {
      const id = randomUUID();
      await client.query("INSERT INTO nopique.products(id,event_id,organization_id,name,price_cents,is_available,description,alcoholic) VALUES($1,$2,$3,$4,$5,$6,$7,$8)", [id, scope.eventId, scope.organizationId, operation.name.trim(), operation.priceCents, operation.isAvailable, operation.description.trim(), operation.alcoholic]);
      await client.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id,total) VALUES($1,$2,$3,$4)", [id, scope.eventId, scope.organizationId, operation.stockTotal]);
    } else {
      const exists = await client.query("SELECT 1 FROM nopique.products WHERE id=$1 AND organization_id=$2 AND event_id=$3", [operation.productId, scope.organizationId, scope.eventId]);
      if (!exists.rowCount) throw new CoreError("NOT_FOUND", "Produto não encontrado neste evento.");
      await client.query("INSERT INTO nopique.product_inventory(product_id,event_id,organization_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [operation.productId, scope.eventId, scope.organizationId]);
      const stock = await client.query("SELECT reserved,sold FROM nopique.product_inventory WHERE product_id=$1 FOR UPDATE", [operation.productId]);
      const product = await client.query("SELECT version FROM nopique.products WHERE id=$1 FOR UPDATE", [operation.productId]);
      if (product.rows[0].version !== operation.version) throw new CoreError("VERSION_CONFLICT", "O produto mudou em outra tela. Recarregue antes de salvar.");
      if (operation.stockTotal < stock.rows[0].reserved + stock.rows[0].sold) throw new CoreError("STOCK_CONFLICT", "O estoque total não pode ser menor que as unidades reservadas e vendidas.");
      await client.query("UPDATE nopique.products SET name=$2,description=$3,price_cents=$4,is_available=$5,alcoholic=$6,version=version+1 WHERE id=$1", [operation.productId, operation.name.trim(), operation.description.trim(), operation.priceCents, operation.isAvailable, operation.alcoholic]);
      await client.query("UPDATE nopique.product_inventory SET total=$2 WHERE product_id=$1", [operation.productId, operation.stockTotal]);
    }
    return readCatalog(client, scope);
  });
}
