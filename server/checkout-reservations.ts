import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { CoreError, inTransaction } from "./database";
import type { CheckoutOrder } from "../lib/checkout-contract";

export const CAMPUS_CHECKOUT_SCOPE = { organizationId: "10000000-0000-4000-8000-000000000001", eventId: "20000000-0000-4000-8000-000000000001", counterId: "30000000-0000-4000-8000-000000000001" };
type Scope = typeof CAMPUS_CHECKOUT_SCOPE;
type RequestItem = { productId: string; quantity: number; expectedUnitPriceCents: number; expectedVersion: number };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

/** Token só existe na memória/cookie; o banco recebe unicamente seu hash. */
export async function ensureBuyerSession(pool: Pool, token?: string) {
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const existing = await pool.query("SELECT id FROM nopique.buyer_sessions WHERE token_hash=$1 AND expires_at>clock_timestamp()", [hash(token)]);
    if (existing.rowCount) return { buyerId: existing.rows[0].id as string };
  }
  const replacement = randomBytes(32).toString("hex"), buyerId = randomUUID();
  await pool.query("INSERT INTO nopique.buyer_sessions(id,token_hash) VALUES($1,$2)", [buyerId, hash(replacement)]);
  return { buyerId, token: replacement };
}
export async function resolveBuyerSession(pool: Pool, token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new CoreError("BUYER_SESSION", "Abra seus pedidos antes de continuar e permita os cookies deste site.");
  const row = await pool.query("SELECT id FROM nopique.buyer_sessions WHERE token_hash=$1 AND expires_at>clock_timestamp()", [hash(token)]);
  if (!row.rowCount) throw new CoreError("BUYER_SESSION", "Sua sessão expirou. Reabra seus pedidos antes de continuar.");
  return row.rows[0].id as string;
}
function parseInput(input: unknown): { creationKey: string; items: RequestItem[] } {
  if (!input || typeof input !== "object") throw new CoreError("INPUT", "Pedido inválido.");
  const value = input as Record<string, unknown>;
  if (typeof value.creationKey !== "string" || !uuid.test(value.creationKey) || !Array.isArray(value.items) || value.items.length < 1 || value.items.length > 10) throw new CoreError("INPUT", "Informe de 1 a 10 produtos e uma tentativa válida.");
  const ids = new Set<string>();
  const items = value.items.map((raw: unknown) => {
    if (!raw || typeof raw !== "object") throw new CoreError("INPUT", "Item inválido.");
    const item = raw as Record<string, unknown>;
    if (typeof item.productId !== "string" || !uuid.test(item.productId) || !Number.isSafeInteger(item.quantity) || Number(item.quantity) < 1 || Number(item.quantity) > 10 || !Number.isSafeInteger(item.expectedUnitPriceCents) || Number(item.expectedUnitPriceCents) < 0 || Number(item.expectedUnitPriceCents) > 1000000 || !Number.isSafeInteger(item.expectedVersion) || Number(item.expectedVersion) < 1) throw new CoreError("INPUT", "Revise quantidades, preços e versões dos produtos.");
    const productId = item.productId.toLowerCase();
    if (ids.has(productId)) throw new CoreError("INPUT", "Produto repetido.");
    ids.add(productId);
    return { productId, quantity: Number(item.quantity), expectedUnitPriceCents: Number(item.expectedUnitPriceCents), expectedVersion: Number(item.expectedVersion) };
  }).sort((a,b) => a.productId.localeCompare(b.productId));
  return { creationKey: value.creationKey.toLowerCase(), items };
}
async function lockEvent(client: PoolClient, scope: Scope) {
  const result = await client.query("SELECT e.is_open FROM nopique.events e JOIN nopique.counters c ON (c.event_id,c.organization_id)=(e.id,e.organization_id) WHERE e.id=$1 AND e.organization_id=$2 AND c.id=$3 FOR UPDATE OF e", [scope.eventId,scope.organizationId,scope.counterId]);
  if (!result.rowCount) throw new CoreError("NOT_FOUND", "Evento não encontrado.");
  // Ordem única compartilhada com edição de catálogo: evento → inventário → produto.
  await client.query("SELECT product_id FROM nopique.product_inventory WHERE event_id=$1 AND organization_id=$2 ORDER BY product_id FOR UPDATE", [scope.eventId, scope.organizationId]);
  return Boolean(result.rows[0].is_open);
}
async function expireReservations(client: PoolClient, scope: Scope) {
  const expired = await client.query("UPDATE nopique.checkout_orders SET status='expired' WHERE event_id=$1 AND organization_id=$2 AND status='reserved' AND expires_at<=clock_timestamp() RETURNING id", [scope.eventId,scope.organizationId]);
  if (!expired.rowCount) return;
  await client.query("UPDATE nopique.product_inventory s SET reserved=s.reserved-x.quantity FROM (SELECT product_id,sum(quantity)::integer AS quantity FROM nopique.checkout_items WHERE order_id=ANY($1::uuid[]) GROUP BY product_id) x WHERE s.product_id=x.product_id AND s.event_id=$2 AND s.organization_id=$3", [expired.rows.map(r=>r.id),scope.eventId,scope.organizationId]);
}
async function readOrders(client: PoolClient, buyerId: string, scope: Scope, id?: string): Promise<CheckoutOrder[]> {
  const orders = await client.query("SELECT id,code,creation_key,status,total_cents,created_at,expires_at FROM nopique.checkout_orders WHERE buyer_id=$1 AND organization_id=$2 AND event_id=$3 AND counter_id=$4 AND ($5::uuid IS NULL OR id=$5) ORDER BY created_at DESC,id LIMIT 50", [buyerId,scope.organizationId,scope.eventId,scope.counterId,id ?? null]);
  if (!orders.rowCount) return [];
  const items = await client.query("SELECT order_id,product_id,name,unit_price_cents,quantity FROM nopique.checkout_items WHERE order_id=ANY($1::uuid[]) ORDER BY product_id", [orders.rows.map(r=>r.id)]);
  return orders.rows.map(row => ({ id:row.id,code:row.code,creationKey:row.creation_key,status:row.status,totalCents:row.total_cents,createdAt:row.created_at.toISOString(),expiresAt:row.expires_at.toISOString(),items:items.rows.filter(i=>i.order_id===row.id).map(i=>({productId:i.product_id,name:i.name,unitPriceCents:i.unit_price_cents,quantity:i.quantity,lineTotalCents:i.unit_price_cents*i.quantity})) }));
}
async function checkBuyer(client: PoolClient, buyerId: string) {
  if (!uuid.test(buyerId)) throw new CoreError("BUYER_SESSION", "Sessão inválida.");
  const buyer = await client.query("SELECT id FROM nopique.buyer_sessions WHERE id=$1 AND expires_at>clock_timestamp()", [buyerId]);
  if (!buyer.rowCount) throw new CoreError("BUYER_SESSION", "Sessão expirada.");
}
export async function listCheckoutReservations(pool: Pool, buyerId: string, scope: Scope) {
  return inTransaction(pool, async client => { await checkBuyer(client,buyerId); await lockEvent(client,scope); await expireReservations(client,scope); return readOrders(client,buyerId,scope); });
}
export async function createCheckoutReservation(pool: Pool, buyerId: string, scope: Scope, raw: unknown): Promise<CheckoutOrder> {
  const input = parseInput(raw);
  const fingerprint = hash(JSON.stringify({scope,items:input.items}));
  return inTransaction(pool, async client => {
    await checkBuyer(client,buyerId);
    const open = await lockEvent(client,scope);
    await expireReservations(client,scope);
    const previous = await client.query("SELECT id,request_hash FROM nopique.checkout_orders WHERE buyer_id=$1 AND creation_key=$2", [buyerId,input.creationKey]);
    if (previous.rowCount) {
      if (previous.rows[0].request_hash !== fingerprint) throw new CoreError("IDEMPOTENCY_CONFLICT", "Esta tentativa já pertence a outro conteúdo. Revise antes de criar uma nova.");
      const order = (await readOrders(client,buyerId,scope,previous.rows[0].id))[0];
      if (!order) throw new CoreError("IDEMPOTENCY_CONFLICT", "Tentativa pertence a outro evento.");
      return order;
    }
    if (!open) throw new CoreError("PAUSED", "Novos pedidos estão pausados pelo organizador.");
    const active = await client.query("SELECT count(*)::integer AS count FROM nopique.checkout_orders WHERE buyer_id=$1 AND status='reserved' AND expires_at>clock_timestamp()", [buyerId]);
    if (active.rows[0].count >= 3) throw new CoreError("ORDER_LIMIT", "Você já tem três pedidos reservados. Aguarde a expiração antes de criar outro.");
    const productRows = await client.query("SELECT id,name,price_cents,is_available,version FROM nopique.products WHERE organization_id=$1 AND event_id=$2 AND id=ANY($3::uuid[]) ORDER BY id FOR SHARE", [scope.organizationId,scope.eventId,input.items.map(i=>i.productId)]);
    if (productRows.rowCount !== input.items.length) throw new CoreError("PRODUCT", "Produto não encontrado neste evento.");
    let total = 0;
    for (const item of input.items) {
      const product = productRows.rows.find(p=>p.id===item.productId)!;
      if (!product.is_available) throw new CoreError("PRODUCT", "Um produto ficou indisponível. Atualize o cardápio.");
      if (product.price_cents !== item.expectedUnitPriceCents || product.version !== item.expectedVersion) throw new CoreError("CATALOG_CHANGED", "O cardápio mudou. Atualize e revise os preços antes de continuar.");
      total += product.price_cents * item.quantity;
      const reserved = await client.query("UPDATE nopique.product_inventory SET reserved=reserved+$1 WHERE product_id=$2 AND event_id=$3 AND organization_id=$4 AND total-reserved-sold >= $1 RETURNING product_id", [item.quantity,item.productId,scope.eventId,scope.organizationId]);
      if (!reserved.rowCount) throw new CoreError("STOCK", "Estoque insuficiente. Atualize o cardápio e ajuste seu carrinho.");
    }
    if (!Number.isSafeInteger(total) || total>100000000) throw new CoreError("INPUT", "Total fora do limite.");
    const id = randomUUID(), code = `TEST-${randomBytes(8).toString("hex").toUpperCase()}`;
    await client.query("INSERT INTO nopique.checkout_orders(id,buyer_id,organization_id,event_id,counter_id,creation_key,request_hash,code,total_cents) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)", [id,buyerId,scope.organizationId,scope.eventId,scope.counterId,input.creationKey,fingerprint,code,total]);
    for (const item of input.items) {
      const product = productRows.rows.find(p=>p.id===item.productId)!;
      await client.query("INSERT INTO nopique.checkout_items(order_id,product_id,event_id,organization_id,name,unit_price_cents,quantity) VALUES($1,$2,$3,$4,$5,$6,$7)", [id,item.productId,scope.eventId,scope.organizationId,product.name,product.price_cents,item.quantity]);
    }
    return (await readOrders(client,buyerId,scope,id))[0];
  });
}
