import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { CoreError, inTransaction } from "./database";

/** Contexto interno de fixtures. NÃO é identidade/autorização e não pode vir de um cliente HTTP. */
export type InternalContext = { organizationId: string; eventId: string; counterId: string; actorId: string };
type RequestedItem = { productId: string; quantity: number };
export type InternalOrder = { id: string; publicCode: string; financialStatus: "pending" | "simulated_confirmed"; serviceStatus: "awaiting_payment" | "available" | "collected"; totalCents: number; items: { productId: string; name: string; priceCents: number; quantity: number; lineTotalCents: number }[] };
export type Pickup = { orderId: string; operationKey: string; actorId: string; recordedAt: string };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function uuid(value: unknown): asserts value is string { if (typeof value !== "string" || !uuidPattern.test(value)) throw new CoreError("INPUT", "Identificador inválido."); }
function contextValues(context: InternalContext) {
  for (const value of [context.organizationId, context.eventId, context.counterId, context.actorId]) uuid(value);
  return [context.organizationId, context.eventId, context.counterId];
}
function parseItems(input: unknown): RequestedItem[] {
  if (!Array.isArray(input) || input.length < 1 || input.length > 10) throw new CoreError("INPUT", "Informe de 1 a 10 produtos.");
  const ids = new Set<string>();
  return input.map((item) => {
    if (!item || typeof item !== "object") throw new CoreError("INPUT", "Item inválido.");
    uuid(item.productId);
    const productId = item.productId.toLowerCase();
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 10 || ids.has(productId)) throw new CoreError("INPUT", "Quantidade inválida ou produto repetido.");
    ids.add(productId);
    // Campos preço/total adicionais são descartados. Nunca são fonte de preço.
    return { productId, quantity: item.quantity };
  }).sort((a, b) => a.productId.localeCompare(b.productId));
}

async function readOrder(client: Pick<PoolClient, "query">, context: InternalContext, id: string): Promise<InternalOrder> {
  uuid(id);
  const values = contextValues(context);
  const order = await client.query("SELECT id, public_code, financial_status, service_status, total_cents FROM nopique.orders WHERE organization_id=$1 AND event_id=$2 AND counter_id=$3 AND id=$4", [...values, id]);
  if (!order.rowCount) throw new CoreError("NOT_FOUND", "Pedido não encontrado neste contexto interno.");
  const items = await client.query("SELECT product_id,name_snapshot,price_cents,quantity,line_total_cents FROM nopique.order_items WHERE order_id=$1 AND organization_id=$2 AND event_id=$3 ORDER BY product_id", [id, context.organizationId, context.eventId]);
  const row = order.rows[0];
  return { id: row.id, publicCode: row.public_code, financialStatus: row.financial_status, serviceStatus: row.service_status, totalCents: row.total_cents, items: items.rows.map((item) => ({ productId: item.product_id, name: item.name_snapshot, priceCents: item.price_cents, quantity: item.quantity, lineTotalCents: item.line_total_cents })) };
}

export async function createInternalOrder(pool: Pool, context: InternalContext, input: { creationKey: string; items: unknown }): Promise<InternalOrder> {
  const values = contextValues(context);
  uuid(input.creationKey);
  const items = parseItems(input.items);
  const fingerprint = createHash("sha256").update(JSON.stringify({ counter: context.counterId.toLowerCase(), items })).digest("hex");
  return inTransaction(pool, async (client) => {
    const previous = await client.query("SELECT id,request_hash,counter_id FROM nopique.orders WHERE organization_id=$1 AND event_id=$2 AND creation_key=$3", [context.organizationId, context.eventId, input.creationKey]);
    if (previous.rowCount) {
      if (previous.rows[0].request_hash !== fingerprint || previous.rows[0].counter_id !== context.counterId.toLowerCase()) throw new CoreError("IDEMPOTENCY_CONFLICT", "A tentativa já pertence a outro conteúdo de pedido.");
      return readOrder(client, context, previous.rows[0].id);
    }
    const event = await client.query("SELECT e.is_open FROM nopique.events e JOIN nopique.counters c ON (c.event_id,c.organization_id)=(e.id,e.organization_id) WHERE e.organization_id=$1 AND e.id=$2 AND c.id=$3 FOR SHARE OF e,c", values);
    if (!event.rowCount) throw new CoreError("CONTEXT", "Organização, evento e balcão não correspondem.");
    if (!event.rows[0].is_open) throw new CoreError("PAUSED", "Novos pedidos estão pausados neste evento interno.");
    const catalog = await client.query("SELECT id,name,price_cents,is_available FROM nopique.products WHERE organization_id=$1 AND event_id=$2 AND id=ANY($3::uuid[]) ORDER BY id FOR SHARE", [context.organizationId, context.eventId, items.map((item) => item.productId)]);
    if (catalog.rows.length !== items.length || catalog.rows.some((row) => !row.is_available)) throw new CoreError("PRODUCT", "Produto indisponível ou fora deste evento.");
    const snapshot = items.map((item) => { const product = catalog.rows.find((row) => row.id === item.productId)!; return { ...item, name: product.name as string, priceCents: product.price_cents as number }; });
    const total = snapshot.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    if (!Number.isSafeInteger(total) || total > 100000000) throw new CoreError("INPUT", "Total fora do limite de desenvolvimento.");
    const id = randomUUID();
    const publicCode = `INTERNAL-${randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase()}`;
    const inserted = await client.query("INSERT INTO nopique.orders(id,organization_id,event_id,counter_id,public_code,creation_key,request_hash,total_cents) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(organization_id,event_id,creation_key) DO NOTHING RETURNING id", [id, ...values, publicCode, input.creationKey, fingerprint, total]);
    if (!inserted.rowCount) {
      const winner = await client.query("SELECT id,request_hash FROM nopique.orders WHERE organization_id=$1 AND event_id=$2 AND creation_key=$3", [context.organizationId, context.eventId, input.creationKey]);
      if (!winner.rowCount || winner.rows[0].request_hash !== fingerprint) throw new CoreError("IDEMPOTENCY_CONFLICT", "A tentativa já pertence a outro conteúdo de pedido.");
      return readOrder(client, context, winner.rows[0].id);
    }
    for (const item of snapshot) await client.query("INSERT INTO nopique.order_items(order_id,product_id,event_id,organization_id,name_snapshot,price_cents,quantity) VALUES($1,$2,$3,$4,$5,$6,$7)", [id, item.productId, context.eventId, context.organizationId, item.name, item.priceCents, item.quantity]);
    return readOrder(client, context, id);
  });
}

export async function getInternalOrder(pool: Pool, context: InternalContext, orderId: string) {
  return inTransaction(pool, (client) => readOrder(client, context, orderId));
}
async function readPickup(client: Pick<PoolClient, "query">, context: InternalContext, orderId: string): Promise<Pickup | null> {
  const result = await client.query("SELECT order_id,operation_key,actor_id,recorded_at FROM nopique.pickups WHERE organization_id=$1 AND event_id=$2 AND counter_id=$3 AND order_id=$4", [...contextValues(context), orderId]);
  if (!result.rowCount) return null;
  const row = result.rows[0];
  return { orderId: row.order_id, operationKey: row.operation_key, actorId: row.actor_id, recordedAt: row.recorded_at.toISOString() };
}
export async function getInternalPickup(pool: Pool, context: InternalContext, orderId: string) {
  return inTransaction(pool, async (client) => { await readOrder(client, context, orderId); return readPickup(client, context, orderId); });
}

export async function collectInternalOrder(pool: Pool, context: InternalContext, orderId: string, operationKey: string): Promise<{ newlyRecorded: boolean; pickup: Pickup }> {
  const values = contextValues(context);
  uuid(orderId); uuid(operationKey);
  return inTransaction(pool, async (client) => {
    // UPDATE obtém lock e reavalia o predicado após outra transação confirmar.
    const updated = await client.query("UPDATE nopique.orders SET service_status='collected' WHERE organization_id=$1 AND event_id=$2 AND counter_id=$3 AND id=$4 AND financial_status='simulated_confirmed' AND service_status='available' RETURNING id", [...values, orderId]);
    if (updated.rowCount) {
      await client.query("INSERT INTO nopique.pickups(order_id,organization_id,event_id,counter_id,operation_key,actor_id) VALUES($1,$2,$3,$4,$5,$6)", [orderId, ...values, operationKey, context.actorId]);
      return { newlyRecorded: true, pickup: (await readPickup(client, context, orderId))! };
    }
    const existing = await readPickup(client, context, orderId);
    if (existing) return { newlyRecorded: false, pickup: existing };
    await readOrder(client, context, orderId); // mesmo erro para pedido ausente/contexto errado
    throw new CoreError("NOT_ELIGIBLE", "Pedido não elegível: pagamento simulado pendente ou atendimento indisponível.");
  });
}
